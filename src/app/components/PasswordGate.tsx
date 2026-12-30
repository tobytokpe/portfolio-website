import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import PROTECTED_CASES from '../data/protectedCases.json';
import { PROTECTED_ASSETS } from '../data/caseStudies';

type Encrypted = { salt: string; iv: string; ct: string; iterations: number };

const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const toB64 = (buf: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(buf)));

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function deriveKey(password: string, enc: Encrypted) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: fromB64(enc.salt), iterations: enc.iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, true, ['decrypt'],
  );
}

async function decryptSections(key: CryptoKey, enc: Encrypted) {
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromB64(enc.iv) }, key, fromB64(enc.ct));
  const json = new TextDecoder().decode(plain);
  // Swap "@img:<name>" placeholders for the bundled image URLs
  return JSON.parse(json, (_k, v) => (typeof v === 'string' && v.startsWith('@img:') ? PROTECTED_ASSETS[v.slice(5)] ?? v : v));
}

interface ProtectedCase {
  storageKey: string;
  passwordHash?: string;
  encryptedId?: string;
  sections: any[];
}

/**
 * The sections of a case study, or null while it's locked. Encrypted case studies only exist as ciphertext in the
 * bundle; the password decrypts them in the browser, and this tab remembers it.
 */
export function useProtectedSections({ storageKey, passwordHash, encryptedId, sections }: ProtectedCase) {
  const unlockedKey = `case-unlocked:${storageKey}`;
  const keyKey = `case-key:${storageKey}`;
  const enc = encryptedId ? (PROTECTED_CASES as Record<string, Encrypted>)[encryptedId] : undefined;

  const [unlocked, setUnlocked] = useState<any[] | null>(() => {
    if (!passwordHash || enc) return null;
    try { return sessionStorage.getItem(unlockedKey) === '1' ? sections : null; } catch { return null; }
  });

  // Re-open an encrypted case study already unlocked in this tab
  useEffect(() => {
    if (!enc || unlocked) return;
    let raw: string | null = null;
    try { raw = sessionStorage.getItem(keyKey); } catch { /* private mode */ }
    if (!raw) return;
    crypto.subtle.importKey('raw', fromB64(raw), 'AES-GCM', false, ['decrypt'])
      .then((key) => decryptSections(key, enc))
      .then(setUnlocked)
      .catch(() => { try { sessionStorage.removeItem(keyKey); } catch { /* ignore */ } });
  }, [enc, keyKey, unlocked]);

  /** Resolves false when the password is wrong. */
  async function unlock(password: string): Promise<boolean> {
    if ((await sha256(password)) !== passwordHash) return false;
    if (!enc) {
      try { sessionStorage.setItem(unlockedKey, '1'); } catch { /* private mode */ }
      setUnlocked(sections);
      return true;
    }
    try {
      const key = await deriveKey(password, enc);
      const decrypted = await decryptSections(key, enc);
      try { sessionStorage.setItem(keyKey, toB64(await crypto.subtle.exportKey('raw', key))); } catch { /* private mode */ }
      setUnlocked(decrypted);
      return true;
    } catch {
      return false;
    }
  }

  return { sections: passwordHash ? unlocked : sections, unlock };
}

/** Sits in the frame where the protected part of a case study starts. */
export function UnlockForm({ onUnlock }: { onUnlock: (password: string) => Promise<boolean> }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await onUnlock(value);
    setBusy(false);
    setError(!ok);
  }

  return (
    <form onSubmit={submit} className="cf-unlock">
      <span className="cf-lock"><Lock size={24} aria-hidden="true" /></span>
      <h2>This case study is protected</h2>
      <p>It covers work under NDA. Enter the password to keep reading.</p>
      <label htmlFor="case-password">Password</label>
      <input
        id="case-password"
        type="password"
        value={value}
        onChange={(e) => { setValue(e.target.value); setError(false); }}
        aria-invalid={error}
        aria-describedby={error ? 'case-password-error' : undefined}
      />
      {error && <p id="case-password-error" role="alert" className="cf-error">That password isn’t right. Check it and try again.</p>}
      <button type="submit" disabled={busy} className="cf-button">{busy ? 'Unlocking…' : 'Unlock'}</button>
      <p>Need access? <a href="mailto:oluwatobi.olowu@outlook.com">Email me</a></p>
    </form>
  );
}
