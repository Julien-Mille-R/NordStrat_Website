
import {
  CappedMap,
  create,
  deriveHmacKeySecret,
  randomInt,
} from 'altcha-lib/frameworks/express';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';

const hmacSecret = process.env.ALTCHA_HMAC_SECRET;

if (!hmacSecret || hmacSecret.length < 64) {
  throw new Error(
    'ALTCHA_HMAC_SECRET doit être défini avec au moins 32 octets aléatoires.',
  );
}

const hmacKeySignatureSecret = await deriveHmacKeySecret(hmacSecret);

const altcha = create({
  hmacSignatureSecret: hmacSecret,
  hmacKeySignatureSecret,

  createChallengeParameters: () => ({
    algorithm: 'PBKDF2/SHA-256',
    cost: 5000,
    counter: randomInt(5000, 10000),
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  }),

  deriveKey,

  // Mémorise les défis utilisés pour empêcher leur réutilisation.
  store: new CappedMap({ maxSize: 1000 }),
});

export default altcha;
