import crypto from 'node:crypto'

// Without a secret every login would fail. A random one works for a single run;
// tokens stop working on restart, so production must set JWT_SECRET.
if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex')
  console.warn('JWT_SECRET is not set; using a random secret for this run')
}
