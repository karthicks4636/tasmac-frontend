// pages\api\rv-stock-bulk-verification.js
// Created on: 2025-05-13 12:11
// Created by: Akash Nagarkar
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ status: false, message: 'Only GET method is allowed' });
  }

  const { verificationId, shopNo } = req.query;

  if (!verificationId || !shopNo) {
    return res.status(400).json({ status: false, message: 'Missing verificationId or shopNo in query params' });
  }

  try {
    // Step 1: Fetch using API 167
    const data167 = await fetchDynamicData(167, {
      p_verificationId: Number(verificationId),
    });

    if (!data167?.data || !Array.isArray(data167.data[1])) {
      throw new Error('API 167 returned no data');
    }

    const holograms = data167.data[1].map(row => row.hologramNo);
    const cases = data167.data[1].map(row => row.caseNo);

    // Step 2: Fetch using API 165
    const data165 = await fetchDynamicData(165, {
      p_hologramNos: holograms.join(','),
      p_caseNos: cases.join(','),
      p_shopId: Number(shopNo),
    });

    if (!data165?.data || !Array.isArray(data165.data[1])) {
      throw new Error('API 165 returned no data');
    }

    const allData1 = data165.data[1];
    const chartHeaders = JSON.parse(data165.data[2][0]?.chartHeaders || '[]');

    // Step 3: Filter data based on chartHeaders
    const filteredData = allData1.map(item =>
      Object.fromEntries(
        chartHeaders
          .map(col => [col.field, item[col.field]])
          .filter(([_, val]) => val !== undefined)
      )
    );

    // Step 4: Insert via API 166
    const data166 = await fetchDynamicData(166, {
      p_jsonData: JSON.stringify(filteredData),
      p_verificationId: verificationId,
    });

    return res.status(200).json(data166);
  } catch (error) {
    console.error('[report-process] Error:', error);
    return res.status(500).json({ status: false, message: error.message });
  }
}
