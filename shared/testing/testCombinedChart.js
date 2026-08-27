// combinedChartComponent.js
import React, { useState } from 'react';
import ChartComponent from './testChart';
import testFetchData from './testFetchData';

const CombinedChartComponent = ({ chartData, chartType, endpoint, level }) => {
  const [selectedBarValue, setSelectedBarValue] = useState(null);
  const [supplierName, setSupplierName] = useState(null);
  const [data2, setData2] = useState(null);
  const [type2, setType2] = useState("");
  const [data3, setData3] = useState(null);
  const [type3, setType3] = useState("");

  const handleBar1Click = (value) => {
    setSupplierName(value.clickedValue);
    console.log("onclick value", value.clickedValue);

    const fetchData = async () => {
      try {
        const data = await testFetchData(endpoint, value.clickedValue);
        setData2(data);
        setType2(JSON.parse(data.data[4][0].title)[0].chartType);
      }
      catch (error) {
        console.log(error);
      }
    };

    fetchData();
  };

  const handleBar2Click = (value) => {
    // setSelectedBarValue(value);
    console.log("onclick value", value.clickedValue);

    if(level == 2) {
      setSelectedBarValue(value);
    }else{
      const fetchData = async () => {
        try {
          const data = await testFetchData("testCombinedChart2", supplierName, value.clickedValue);
          setData3(data);
          setType3(JSON.parse(data.data[4][0].title)[0].chartType);
        }
        catch (error) {
          console.log(error);
        }
      };
  
      fetchData();
    }
  };

  const handleBar3Click = (value) => {
    setSelectedBarValue(value);
  };

  console.log("data2", typeof data2);
  return (
    <div style={{ display: 'flex' }}>
      <div style={{ flex: 1 }}>
        {supplierName ? <h1>Selected Supplier: {supplierName}</h1> : null}
        <ChartComponent chartType={chartType} chartData={chartData} onBarClick={handleBar1Click} />
      </div>
      {data2 ? (
        <div style={{ flex: 1 }}>
          <ChartComponent key={JSON.stringify(data2)} chartType={type2} chartData={data2} onBarClick={handleBar2Click} />
        </div>
      ) : null}
      {data3 ? (
        <div style={{ flex: 1 }}>
          <ChartComponent key={JSON.stringify(data3)} chartType={type3} chartData={data3} onBarClick={handleBar3Click} />
        </div>
      ) : null}
    </div>
  );
};

export default CombinedChartComponent;
