import pool from '../../utils/db'; // Path to your db.js file

// This is the main API route handler function for fetching schools
export default async function handler(req, res) {
  // Only allow GET requests to this API route
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    // Execute a SELECT query to get specific fields (id, name, address, city, image)
    // from the 'schools' table. Order them by name for a consistent list.
    const [rows] = await pool.execute(
      'SELECT id, name, address, city, image FROM schools ORDER BY name ASC'
    );

    // Send the fetched rows as a JSON response with a 200 OK status
    res.status(200).json(rows);
  } catch (error) {
    console.error('Database error:', error); // Log the detailed error for debugging
    // Send a 500 Internal Server Error response if fetching fails
    res.status(500).json({ message: 'Failed to fetch schools from the database.' });
  }
}