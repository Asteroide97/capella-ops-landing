import { createCipheriv, createDecipheriv, createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { get, put } from "@vercel/blob";
import { TOTP } from "otpauth";

const file = "admin/web-v1.json";
export const lifetime = 3600;
export const random = () => randomBytes(32).toString("base64url");
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const matches = (value: string, hash: string) => /^[a-f0-9]{64}$/.test(hash) &&
  timingSafeEqual(Buffer.from(digest(value)), Buffer.from(hash));

type Account = {
  salt: string; iv: string; tag: string; encrypted: string;
  counter: number; session: string; expires: number;
};

export function activation(value: string) {
  return /^[\w-]{43}$/.test(value) && matches(value, process.env.WEB_ADMIN_ACTIVATION_SHA256 ?? "");
}

export async function account() {
  const response = await get(file, { access: "private", useCache: false });
  if (!response) return null;
  if (response.statusCode !== 200) throw new Error("Account unavailable");
  const data: Account = await new Response(response.stream).json();
  return { data, etag: response.blob.etag };
}
type Current = Awaited<ReturnType<typeof account>>;

export function valid(current: Current, token: string) {
  return !!current && current.data.expires > Date.now() && matches(token, current.data.session);
}

async function save(data: Account, etag?: string) {
  // Atomic first enrollment. Later writes must still match the account we read.
  await put(file, JSON.stringify(data), {
    access: "private", addRandomSuffix: false, contentType: "application/json",
    ...(etag ? { ifMatch: etag } : { allowOverwrite: false })
  });
}

export async function logout(token: string) {
  const current = await account();
  if (current && valid(current, token))
    await save({ ...current.data, session: "", expires: 0 }, current.etag);
}

export function authenticator(secret: string) {
  return new TOTP({ issuer: "Capella Ops", label: "Métricas web", secret, digits: 6, period: 30 });
}

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, 32, { N: 131072, r: 8, p: 1, maxmem: 160 * 1024 * 1024 },
      (err, key) => err ? reject(err) : resolve(key)));
}

export async function login(password: string, code: string, setup?: { key: string; secret: string }) {
  if (password.length < 14 || password.length > 128 || !/^\d{6}$/.test(code)) return null;
  if (setup && !activation(setup.key)) return null;
  const current = await account();
  if (setup ? current : !current) return null;
  const salt = current?.data.salt ?? random();
  const key = await derive(password, salt);
  let secret: string;
  if (current) {
    const a = current.data;
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(a.iv, "hex"));
    decipher.setAuthTag(Buffer.from(a.tag, "hex"));
    try {
      secret = decipher.update(a.encrypted, "hex", "utf8") + decipher.final("utf8");
    } catch { return null; }
  } else if (setup) secret = setup.secret;
  else return null;

  const now = Date.now();
  const delta = authenticator(secret).validate({ token: code, timestamp: now, window: 1 });
  if (delta === null) return null;
  const counter = Math.floor(now / 30000) + delta;
  if (current && counter <= current.data.counter) return null;

  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = cipher.update(secret, "utf8", "hex") + cipher.final("hex");
  const token = random();
  await save({ salt, iv: iv.toString("hex"), encrypted, tag: cipher.getAuthTag().toString("hex"),
    counter, session: digest(token), expires: now + lifetime * 1000 }, current?.etag);
  return token;
}
