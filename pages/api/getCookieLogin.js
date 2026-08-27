import Cors from 'cors';

// Initialize the cors middleware
const cors = Cors({
  methods: ['GET', 'HEAD'],
  origin: '*', // You can specify a specific origin or use '*' to allow all origins
});

// Helper method to wait for middleware to execute before continuing
// And to throw an error when an error happens in a middleware
function runMiddleware(req, res, fn) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) {
        return reject(result);
      }

      return resolve(result);
    });
  });
}

export default async function handler(req, res) {
  // Run the middleware
  await runMiddleware(req, res, cors);

  const tasmacLoginToken = req.cookies.TASMAC;

  if (!tasmacLoginToken) {
    return res.status(401).json({ error: 'Session expired' });
  }

  return res.status(200).json({ tasmacLoginToken });
}
