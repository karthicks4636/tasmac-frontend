// /api/logout.js

export default async function handler(req, res) {
  // Clear the HttpOnly cookie
  res.setHeader('Set-Cookie', `TASMAC=deleted; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Domain=${process.env.COOKIE_URL};  HttpOnly`);

  // Wait for a short time to ensure the cookie is deleted
  await new Promise(resolve => setTimeout(resolve, 1000));

  res.status(200).json({ message: 'Logged out successfully' });
}

