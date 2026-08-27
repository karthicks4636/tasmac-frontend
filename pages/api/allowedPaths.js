import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';

export default async function handler(req, res) {
  try {
    const { roleId } = req.query; // Role ID from middleware request
    if (!roleId) return res.status(401).json({ error: 'Unauthorized' });

    const params = { p_roleId: roleId };
    const menu = await fetchDynamicData(25, params);

    const allowedPaths = menu.data.map((item) => item.linkPath);
    res.status(200).json({ allowedPaths });
  } catch (error) {
    console.error('Error fetching menu:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
}
