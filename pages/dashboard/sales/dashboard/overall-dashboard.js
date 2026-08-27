// pages/dashboard/sales/dashboard/overall-dashboard.js
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from "next/router";
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import MultiColorButton from "@/component/multicolorButton";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import ReplyIcon from '@mui/icons-material/Reply';
import TodayIcon from '@mui/icons-material/Today';
import AdvancedFilter from '@/shared/filters/filter-region-district-overall-dashboard';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import { 
  Card, 
  CardContent, 
  Typography, 
  Box, 
  Paper, 
  Chip, 
  CircularProgress,
  Grid,
  IconButton,
  Tooltip,
  alpha,
  Fade,
  Divider,
  Avatar
} from '@mui/material';
import { styled } from '@mui/material/styles';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import LocalDrinkIcon from '@mui/icons-material/LocalDrink';
import ReceiptIcon from '@mui/icons-material/Receipt';
import CalculateIcon from '@mui/icons-material/Calculate';
import RefreshIcon from '@mui/icons-material/Refresh';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import StorefrontIcon from '@mui/icons-material/Storefront';

// Styled components with indigo theme
const GlassCard = styled(Card)(({ theme }) => ({
  background: 'linear-gradient(135deg, rgba(255,255,255,0.98) 0%, rgba(238, 242, 255, 0.95) 100%)',
  backdropFilter: 'blur(10px)',
  borderRadius: '16px',
  boxShadow: '0 4px 20px rgba(102, 126, 234, 0.08), 0 1px 2px rgba(0, 0, 0, 0.02)',
  border: '1px solid rgba(102, 126, 234, 0.1)',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 12px 32px rgba(102, 126, 234, 0.15)',
  }
}));

const MetricCard = styled(Paper)(({ theme, gradient }) => ({
  padding: '16px 18px',
  borderRadius: '16px',
  background: gradient || 'linear-gradient(135deg, #ffffff 0%, #f0f4ff 100%)',
  boxShadow: '0 4px 16px rgba(102, 126, 234, 0.08), 0 1px 2px rgba(0, 0, 0, 0.02)',
  border: '1px solid rgba(102, 126, 234, 0.08)',
  transition: 'all 0.3s ease',
  position: 'relative',
  overflow: 'hidden',
  cursor: 'pointer',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: '0 8px 24px rgba(102, 126, 234, 0.15)',
  },
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: gradient || 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)',
  }
}));

const AnimatedHeader = styled('div')({
  transition: 'all 0.3s ease',
  animation: 'slideDown 0.3s ease-out',
  '@keyframes slideDown': {
    from: {
      opacity: 0,
      transform: 'translateY(-10px)'
    },
    to: {
      opacity: 1,
      transform: 'translateY(0)'
    }
  }
});

const StyledChip = styled(Chip)(({ theme }) => ({
  borderRadius: '8px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  fontWeight: 600,
  height: '28px',
  fontSize: '12px',
  '& .MuiChip-label': {
    padding: '0 12px',
  }
}));

const SectionTitle = styled(Typography)(({ theme, color }) => ({
  fontWeight: 600,
  color: '#1e293b',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  fontSize: '0.9rem',
  padding: '8px 16px',
  background: color || 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
  borderRadius: '10px',
  border: '1px solid rgba(102, 126, 234, 0.15)',
}));

const ReportPage = () => {
  const router = useRouter();
  
  // State variables
  const [allData1, setAllData1] = useState([]);
  const [allData2, setAllData2] = useState([]);
  const [allData3, setAllData3] = useState([]);
  const [allData4, setAllData4] = useState([]);
  const [chartData1, setChartData1] = useState([]);
  const [chartData2, setChartData2] = useState([]);
  const [chartData3, setChartData3] = useState([]);
  const [chartData4, setChartData4] = useState([]);
  const [chartTitle1, setChartTitle1] = useState([]);
  const [chartTitle2, setChartTitle2] = useState([]);
  const [isLoading1, setIsLoading1] = useState(false);
  const [isLoading2, setIsLoading2] = useState(false);
  const [isLoading3, setIsLoading3] = useState(false);
  const [isLoading4, setIsLoading4] = useState(false);
  const [columns1, setColumns1] = useState([]);
  const [columns2, setColumns2] = useState([]);
  const [columns3, setColumns3] = useState([]);
  const [columns4, setColumns4] = useState([]);
  const [pageTitle, setPageTitle] = useState("");
  const [dateTitle, setDateTitle] = useState("");
  const [pageTitle3, setPageTitle3] = useState("");
  const [pageTitle4, setPageTitle4] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [error1, setError1] = useState(null);
  const [error2, setError2] = useState(null);
  const [error3, setError3] = useState(null);
  const [error4, setError4] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedShopNo, setSelectedShopNo] = useState(null);
  const [abortController, setAbortController] = useState(null);
  const [toggleDays, setToggleDays] = useState(true);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  
  // Derived metrics
  const [todayMetrics, setTodayMetrics] = useState({
    totalSales: 0,
    totalBottles: 0,
    totalBills: 0,
    avgBill: 0
  });
  
  const [yesterdayMetrics, setYesterdayMetrics] = useState({
    totalSales: 0,
    totalBottles: 0,
    totalBills: 0,
    avgBill: 0
  });

  // Helper function to extract numeric value
  const extractNumericValue = (value) => {
    if (value === null || value === undefined) return 0;
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const cleaned = value.replace(/[^0-9.-]/g, '');
      return parseFloat(cleaned) || 0;
    }
    return 0;
  };

  // Calculate metrics from data
  useEffect(() => {
    if (allData1.length > 0 && allData1[0]) {
      const row = allData1[0];
      let totalSales = 0;
      let totalBottles = 0;
      let totalBills = 0;
      
      if (columns1.length > 0) {
        columns1.forEach(col => {
          const value = extractNumericValue(row[col.field]);
          const title = col.title.toLowerCase();
          
          if (title.includes('amount') || title.includes('sales') || title === 'total' || title.includes('value')) {
            if (value > totalSales) totalSales = value;
          }
          if (title.includes('bottle') || title.includes('quantity') || title.includes('qty')) {
            if (value > totalBottles) totalBottles = value;
          }
          if (title.includes('bill') || title.includes('invoice') || title.includes('receipt') || title.includes('count')) {
            if (value > totalBills) totalBills = value;
          }
        });
      }
      
      if (totalSales === 0 || totalBottles === 0) {
        const numericValues = Object.values(row).filter(v => typeof v === 'number' || !isNaN(parseFloat(v)));
        if (numericValues.length >= 2) {
          if (totalSales === 0) totalSales = extractNumericValue(numericValues[0]);
          if (totalBottles === 0) totalBottles = extractNumericValue(numericValues[1]);
        } else if (numericValues.length === 1) {
          if (totalSales === 0) totalSales = extractNumericValue(numericValues[0]);
        }
      }
      
      const avgBill = totalBills > 0 ? totalBottles / totalBills : 0;
      
      setTodayMetrics({ totalSales, totalBottles, totalBills, avgBill });
    }
    
    if (allData2.length > 0 && allData2[0]) {
      const row = allData2[0];
      let totalSales = 0;
      let totalBottles = 0;
      let totalBills = 0;
      
      if (columns2.length > 0) {
        columns2.forEach(col => {
          const value = extractNumericValue(row[col.field]);
          const title = col.title.toLowerCase();
          
          if (title.includes('amount') || title.includes('sales') || title === 'total' || title.includes('value')) {
            if (value > totalSales) totalSales = value;
          }
          if (title.includes('bottle') || title.includes('quantity') || title.includes('qty')) {
            if (value > totalBottles) totalBottles = value;
          }
          if (title.includes('bill') || title.includes('invoice') || title.includes('receipt') || title.includes('count')) {
            if (value > totalBills) totalBills = value;
          }
        });
      }
      
      if (totalSales === 0 || totalBottles === 0) {
        const numericValues = Object.values(row).filter(v => typeof v === 'number' || !isNaN(parseFloat(v)));
        if (numericValues.length >= 2) {
          if (totalSales === 0) totalSales = extractNumericValue(numericValues[0]);
          if (totalBottles === 0) totalBottles = extractNumericValue(numericValues[1]);
        } else if (numericValues.length === 1) {
          if (totalSales === 0) totalSales = extractNumericValue(numericValues[0]);
        }
      }
      
      const avgBill = totalBills > 0 ? totalBottles / totalBills : 0;
      
      setYesterdayMetrics({ totalSales, totalBottles, totalBills, avgBill });
    }
  }, [allData1, allData2, columns1, columns2]);

  // Main fetch function
  const fetchData = async () => {
    if (selectedRegion === null || selectedRegion === undefined ||
        selectedDistrict === null || selectedDistrict === undefined ||
        selectedShopNo === null || selectedShopNo === undefined) {
      return;
    }

    setIsLoading1(true);
    setIsLoading2(true);
    setIsLoading3(true);
    setIsLoading4(true);
    setError1(null);
    setError2(null);
    setError3(null);
    setError4(null);

    try {
      const controller = new AbortController();
      setAbortController(controller);
      const signal = controller.signal;

      const params1 = {
        p_reportId: 184,
        p_regionId: Number(selectedRegion),
        p_districtId: Number(selectedDistrict),
        p_shopNo: Number(selectedShopNo),
      };
      const params2 = {
        p_reportId: 185,
        p_regionId: Number(selectedRegion),
        p_districtId: Number(selectedDistrict),
        p_shopNo: Number(selectedShopNo),
      };
      const params3 = {
        p_reportId: 186,
        p_regionId: Number(selectedRegion),
      };
      const params4 = {
        p_reportId: 187,
        p_districtId: Number(selectedDistrict),
      };

      console.log("Fetching data with params:", { params1, params2, params3, params4 });

      const [data1, data2, data3, data4] = await Promise.all([
        fetchDynamicData(98, params1, { signal }),
        fetchDynamicData(98, params2, { signal }),
        fetchDynamicData(112, params3, { signal }),
        fetchDynamicData(114, params4, { signal })
      ]);

      console.log("Data1 (Today):", data1);
      console.log("Data2 (Yesterday):", data2);
      console.log("Data3 (District):", data3);
      console.log("Data4 (Shop):", data4);

      // Process Today's Data (184)
      if (data1?.data) {
        setAllData1(data1.data[1] || []);
        if (data1.data[0] && data1.data[0][0] && data1.data[0][0].reportHeaders) {
          setColumns1(JSON.parse(data1.data[0][0].reportHeaders));
        }
        if (data1.data[4] && data1.data[4][0] && data1.data[4][0].title) {
          const titleData = JSON.parse(data1.data[4][0].title);
          setPageTitle(titleData[0]?.chartTitle || "Sales Dashboard");
          if (titleData[0]?.chartTitle2) {
            setDateTitle(titleData[0].chartTitle2);
          }
        }
        setChartData1(data1.data[3] || []);
        if (data1.data[2] && data1.data[2][0] && data1.data[2][0].chartHeaders) {
          setChartTitle1(JSON.parse(data1.data[2][0].chartHeaders));
        }
        setError1(null);
      } else {
        setError1(data1?.response?.data || (data1?.message === "canceled" ? null : data1?.message || "No data found"));
        setAllData1([]);
        setChartData1([]);
        setChartTitle1([]);
      }

      // Process Yesterday's Data (185)
      if (data2?.data) {
        setAllData2(data2.data[1] || []);
        if (data2.data[0] && data2.data[0][0] && data2.data[0][0].reportHeaders) {
          setColumns2(JSON.parse(data2.data[0][0].reportHeaders));
        }
        setChartData2(data2.data[3] || []);
        if (data2.data[2] && data2.data[2][0] && data2.data[2][0].chartHeaders) {
          setChartTitle2(JSON.parse(data2.data[2][0].chartHeaders));
        }
        setError2(null);
      } else {
        setError2(data2?.response?.data || (data2?.message === "canceled" ? null : data2?.message || "No data found"));
        setAllData2([]);
        setChartData2([]);
        setChartTitle2([]);
      }

      // Process District Report (186)
      if (data3?.data) {
        setAllData3(data3.data[1] || []);
        if (data3.data[0] && data3.data[0][0] && data3.data[0][0].reportHeaders) {
          setColumns3(JSON.parse(data3.data[0][0].reportHeaders));
        }
        if (data3.data[4] && data3.data[4][0] && data3.data[4][0].title) {
          const titleData = JSON.parse(data3.data[4][0].title);
          setPageTitle3(titleData[0]?.chartTitle || "District Report");
        }
        setChartData3(data3.data[3] || []);
        setError3(null);
      } else {
        setError3(data3?.response?.data || (data3?.message === "canceled" ? null : data3?.message || "No data found"));
        setAllData3([]);
        setChartData3([]);
      }

      // Process Shop Report (187)
      if (data4?.data) {
        setAllData4(data4.data[1] || []);
        if (data4.data[0] && data4.data[0][0] && data4.data[0][0].reportHeaders) {
          setColumns4(JSON.parse(data4.data[0][0].reportHeaders));
        }
        if (data4.data[4] && data4.data[4][0] && data4.data[4][0].title) {
          const titleData = JSON.parse(data4.data[4][0].title);
          setPageTitle4(titleData[0]?.chartTitle || "Shop Report");
        }
        setChartData4(data4.data[3] || []);
        setError4(null);
      } else {
        setError4(data4?.response?.data || (data4?.message === "canceled" ? null : data4?.message || "No data found"));
        setAllData4([]);
        setChartData4([]);
      }

      setIsInitialLoad(false);
    } catch (error) {
      console.error("Error fetching data:", error);
      if (error.name !== "AbortError") {
        setError1(error.message || "An error occurred");
      }
    } finally {
      setIsLoading1(false);
      setIsLoading2(false);
      setIsLoading3(false);
      setIsLoading4(false);
    }
  };

  // Auto-load when filters change
  useEffect(() => {
    if (selectedRegion !== null && selectedRegion !== undefined &&
        selectedDistrict !== null && selectedDistrict !== undefined &&
        selectedShopNo !== null && selectedShopNo !== undefined) {
      
      fetchData();
      
      // Auto-refresh every 5 minutes
      const interval = setInterval(() => {
        console.log("Auto-refreshing data...");
        fetchData();
      }, 300000);

      return () => {
        clearInterval(interval);
        if (abortController) {
          abortController.abort();
        }
      };
    }
  }, [selectedRegion, selectedDistrict, selectedShopNo]);

  // Handle toggle days - just toggle state without refresh
  const handleToggleDays = () => {
    setToggleDays(prev => !prev);
  };

  const handleCancelFetch = () => {
    if (abortController) {
      abortController.abort();
      setIsLoading1(false);
      setIsLoading2(false);
      setIsLoading3(false);
      setIsLoading4(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshKey(prevKey => prevKey + 1);
    await fetchData();
  };

  const handleFilterChange = (value) => {
    console.log("Filter changed:", value);
    // Always update the state, even if values are the same
    setSelectedDistrict(value.selectedDistrict);
    setSelectedRegion(value.selectedRegion);
    setSelectedShopNo(value.selectedShopNo);
  };

  const isLoading = isLoading1 || isLoading2 || isLoading3 || isLoading4;

  // Format currency
  const formatCurrency = (value) => {
    const num = extractNumericValue(value);
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(num);
  };

  // Format number
  const formatNumber = (value) => {
    const num = extractNumericValue(value);
    return new Intl.NumberFormat('en-IN').format(num);
  };

  // Calculate percentage change
  const getPercentageChange = (current, previous) => {
    const curr = extractNumericValue(current);
    const prev = extractNumericValue(previous);
    if (prev === 0) return curr > 0 ? 100 : 0;
    return ((curr - prev) / prev) * 100;
  };

  // Metric Card Component
  const MetricCardComponent = ({ title, value, icon, gradient, previousValue }) => {
    const percentageChange = previousValue !== undefined ? getPercentageChange(value, previousValue) : 0;
    const isPositive = percentageChange >= 0;
    const numericValue = extractNumericValue(value);
    let formattedValue = formatNumber(numericValue);
    
    if (title === 'TOTAL SALES') {
      formattedValue = formatCurrency(numericValue);
    } else if (title === 'AVG BILL VALUE') {
      formattedValue = formatNumber(numericValue);
    }
    
    return (
      <MetricCard gradient={gradient}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box flex={1}>
            <Typography variant="caption" color="textSecondary" fontWeight={600} letterSpacing="0.5px" sx={{ fontSize: '11px' }}>
              {title}
            </Typography>
            <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5, color: '#1e293b', fontSize: { xs: '20px', sm: '24px' } }}>
              {formattedValue}
            </Typography>
            {previousValue !== undefined && (
              <Box display="flex" alignItems="center" sx={{ mt: 0.5 }}>
                {isPositive ? (
                  <TrendingUpIcon sx={{ fontSize: 14, color: '#10b981', mr: 0.3 }} />
                ) : (
                  <TrendingDownIcon sx={{ fontSize: 14, color: '#ef4444', mr: 0.3 }} />
                )}
                <Typography variant="caption" fontWeight={600} color={isPositive ? '#10b981' : '#ef4444'} sx={{ fontSize: '11px' }}>
                  {Math.abs(percentageChange).toFixed(1)}%
                </Typography>
              </Box>
            )}
          </Box>
          <Box
            sx={{
              background: gradient || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '14px',
              padding: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: '44px',
              minHeight: '44px'
            }}
          >
            {icon}
          </Box>
        </Box>
      </MetricCard>
    );
  };

  return (
    <div className='relative pb-6' style={{ background: '#f0f4ff', minHeight: '100vh' }}>
      <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
      <PageHeader
        currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
        activepage="Dashboard"
        mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
      />
      
      <AnimatedHeader className='box box-body flex-row justify-between items-center box-title px-4 py-3 gap-3 border-none drop-shadow-lg select-none' style={{ 
        borderRadius: '12px', 
        margin: '0 12px 16px 12px', 
        background: 'linear-gradient(135deg, #e8edff 0%, #dce3ff 100%)',
        border: '1px solid rgba(102, 126, 234, 0.15)'
      }}>
        <div className='flex gap-2 items-center'>
          {isLoading ? (
            <CircularProgress size={24} sx={{ color: '#667eea' }} />
          ) : (
            <>
              <StorefrontIcon sx={{ color: '#667eea', fontSize: 24 }} />
              <Typography variant="h6" fontWeight={700} sx={{ 
                color: '#1e293b', 
                fontSize: '1.1rem',
                background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.12) 0%, rgba(118, 75, 162, 0.12) 100%)',
                padding: '4px 16px',
                borderRadius: '8px',
                border: '1px solid rgba(102, 126, 234, 0.15)'
              }}>
                {pageTitle || "Sales Dashboard"}
              </Typography>
              {dateTitle && (
                <StyledChip 
                  label={dateTitle}
                  size="small"
                  icon={<CalendarTodayIcon sx={{ fontSize: 14 }} />}
                />
              )}
            </>
          )}
        </div>
        <Box display="flex" gap={1.5}>
          <Tooltip title="Refresh Data">
            <IconButton onClick={handleRefresh} disabled={isLoading} sx={{ 
              borderRadius: '10px',
              background: alpha('#667eea', 0.15),
              padding: '6px',
              '&:hover': { background: alpha('#667eea', 0.25) }
            }}>
              <RefreshIcon sx={{ color: '#667eea', fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </AnimatedHeader>

      {/* Advanced Filter - Separate Component */}
      <div style={{ padding: '0 12px' }}>
        <AdvancedFilter
          onFilterChange={handleFilterChange}
          loading={isLoading}
          handleCancelFetch={handleCancelFetch}
        />
      </div>

      {/* 1. KPI Metric Cards */}
      <Box sx={{ px: 2, mt: 3 }}>
        <Fade in={true} timeout={800}>
          <Box>
            <SectionTitle color="linear-gradient(135deg, rgba(102, 126, 234, 0.12) 0%, rgba(118, 75, 162, 0.12) 100%)">
              <AttachMoneyIcon sx={{ color: '#667eea', fontSize: 18 }} />
              Key Performance Indicators
            </SectionTitle>
            <Grid container spacing={2} sx={{ mt: 0.5 }}>
              <Grid item xs={6} sm={3}>
                <MetricCardComponent
                  title="TOTAL SALES"
                  value={todayMetrics.totalSales}
                  previousValue={yesterdayMetrics.totalSales}
                  icon={<AttachMoneyIcon sx={{ fontSize: 24, color: 'white' }} />}
                  gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <MetricCardComponent
                  title="TOTAL BOTTLES"
                  value={todayMetrics.totalBottles}
                  previousValue={yesterdayMetrics.totalBottles}
                  icon={<LocalDrinkIcon sx={{ fontSize: 24, color: 'white' }} />}
                  gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <MetricCardComponent
                  title="TOTAL BILLS"
                  value={todayMetrics.totalBills}
                  previousValue={yesterdayMetrics.totalBills}
                  icon={<ReceiptIcon sx={{ fontSize: 24, color: 'white' }} />}
                  gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
                />
              </Grid>
              <Grid item xs={6} sm={3}>
                <MetricCardComponent
                  title="AVG BILL VALUE"
                  value={todayMetrics.avgBill}
                  previousValue={yesterdayMetrics.avgBill}
                  icon={<CalculateIcon sx={{ fontSize: 24, color: 'white' }} />}
                  gradient="linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
                />
              </Grid>
            </Grid>
          </Box>
        </Fade>
      </Box>

      {/* 2. Data Summary */}
      <Box sx={{ px: 2, mt: 3 }}>
        <Fade in={true} timeout={1000}>
          <Box>
            <SectionTitle color="linear-gradient(135deg, rgba(79, 172, 254, 0.12) 0%, rgba(0, 242, 254, 0.12) 100%)">
              <ReceiptIcon sx={{ color: '#4facfe', fontSize: 18 }} />
              Data Summary
            </SectionTitle>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-3' style={{ marginTop: '8px' }}>
              {/* Today's Summary */}
              <div className="box" style={{ border: "none", boxShadow: "0 2px 12px rgba(102, 126, 234, 0.08)", borderRadius: "12px", overflow: "hidden", background: 'linear-gradient(135deg, #ffffff 0%, #f8faff 100%)' }}>
                <div className='box-header' style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", padding: "8px 16px" }}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ color: 'white', textAlign: 'center', fontSize: '0.85rem' }}>
                    Today&apos;s Summary
                  </Typography>
                </div>
                {isLoading1 ? (
                  <div className="box-body" style={{ padding: '20px' }}><Loader /></div>
                ) : error1 ? (
                  <ErrorMessageBox errorMessage={error1} />
                ) : allData1.length > 0 && columns1.length > 0 ? (
                  <div className="box-body p-3">
                    <table className="min-w-full border border-indigo-100 text-left">
                      <tbody>
                        {columns1.map((column, index) => (
                          <tr key={index} className={index % 2 === 0 ? "bg-indigo-50/50 border-b border-indigo-100" : "hover:bg-indigo-50/30 border-b border-indigo-100"}>
                            <td className="px-3 py-2 text-gray-700 font-medium text-sm">{column.title}</td>
                            <td className="px-3 py-2 text-gray-900 text-right text-sm font-semibold">{allData1[0]?.[column.field] || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="box-body p-3 text-center text-gray-500 text-sm">No data found</div>
                )}
              </div>

              {/* Yesterday's Summary */}
              <div className="box" style={{ border: "none", boxShadow: "0 2px 12px rgba(102, 126, 234, 0.08)", borderRadius: "12px", overflow: "hidden", background: 'linear-gradient(135deg, #ffffff 0%, #f8faff 100%)' }}>
                <div className='box-header' style={{ background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)", padding: "8px 16px" }}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ color: 'white', textAlign: 'center', fontSize: '0.85rem' }}>
                    Yesterday&apos;s Summary
                  </Typography>
                </div>
                {isLoading2 ? (
                  <div className="box-body" style={{ padding: '20px' }}><Loader /></div>
                ) : error2 ? (
                  <ErrorMessageBox errorMessage={error2} />
                ) : allData2.length > 0 && columns2.length > 0 ? (
                  <div className="box-body p-3">
                    <table className="min-w-full border border-indigo-100 text-left">
                      <tbody>
                        {columns2.map((column, index) => (
                          <tr key={index} className={index % 2 === 0 ? "bg-indigo-50/50 border-b border-indigo-100" : "hover:bg-indigo-50/30 border-b border-indigo-100"}>
                            <td className="px-3 py-2 text-gray-700 font-medium text-sm">{column.title}</td>
                            <td className="px-3 py-2 text-gray-900 text-right text-sm font-semibold">{allData2[0]?.[column.field] || 0}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="box-body p-3 text-center text-gray-500 text-sm">No data found</div>
                )}
              </div>
            </div>
          </Box>
        </Fade>
      </Box>

      {/* 3. Liquor Bottle Distribution - Tables only (no pie charts) */}
      <Box sx={{ px: 2, mt: 3 }}>
        <Fade in={true} timeout={1100}>
          <Box>
            <SectionTitle color="linear-gradient(135deg, rgba(240, 147, 251, 0.15) 0%, rgba(245, 87, 108, 0.15) 100%)">
              <LocalDrinkIcon sx={{ color: '#f093fb', fontSize: 18 }} />
              Liquor Bottle Distribution
            </SectionTitle>
            
            {/* Liquor Details Tables */}
            <div className='grid grid-cols-1 md:grid-cols-2 gap-3' style={{ marginTop: '8px' }}>
              {/* Today's Liquor Details */}
              <div className="box" style={{ border: "none", boxShadow: "0 2px 12px rgba(102, 126, 234, 0.08)", borderRadius: "12px", overflow: "hidden", background: 'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)' }}>
                <div className='box-header' style={{ background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)", padding: "8px 16px" }}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ color: 'white', textAlign: 'center', fontSize: '0.85rem' }}>
                    Today&apos;s Bottle Count
                  </Typography>
                </div>
                {isLoading1 ? (
                  <div className="box-body" style={{ padding: '20px' }}><Loader /></div>
                ) : error1 ? (
                  <ErrorMessageBox errorMessage={error1} />
                ) : chartData1.length > 0 && chartTitle1.length > 0 ? (
                  <div className="box-body p-3">
                    <table className="min-w-full border border-pink-100 text-left">
                      <thead>
                        <tr className="bg-pink-50/70 border-b border-pink-100">
                          <th className="px-3 py-2 text-gray-700 font-bold text-left text-sm">Liquor Type</th>
                          <th className="px-3 py-2 text-gray-700 font-bold text-right text-sm">Bottle Count</th>
                        </tr>
                      </thead>
                      <tbody>
                        {chartTitle1.map((column, index) => {
                          const isTotal = column.field === 'total' || column.field === 'total1' || column.field === 'grand_total';
                          return (
                            <tr key={index} className={isTotal ? "bg-pink-100/50 border-b border-pink-100 font-bold" : "hover:bg-pink-50/30 border-b border-pink-100"}>
                              <td className={`px-3 py-2 text-gray-700 text-sm ${isTotal ? '' : 'border-r border-pink-100'}`}>{column.title}</td>
                              <td className="px-3 py-2 text-gray-900 text-right text-sm font-semibold">{chartData1[0]?.[column.field] || 0}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="box-body p-3 text-center text-gray-500 text-sm">No liquor data found</div>
                )}
              </div>

              {/* Yesterday's Liquor Details */}
              <div className="box" style={{ border: "none", boxShadow: "0 2px 12px rgba(102, 126, 234, 0.08)", borderRadius: "12px", overflow: "hidden", background: 'linear-gradient(135deg, #ffffff 0%, #fdf2f8 100%)' }}>
                <div className='box-header' style={{ background: "linear-gradient(135deg, #f5576c 0%, #f093fb 100%)", padding: "8px 16px" }}>
                  <Typography variant="subtitle2" fontWeight={600} sx={{ color: 'white', textAlign: 'center', fontSize: '0.85rem' }}>
                    Yesterday&apos;s Bottle Count
                  </Typography>
                </div>
                {isLoading2 ? (
                  <div className="box-body" style={{ padding: '20px' }}><Loader /></div>
                ) : error2 ? (
                  <ErrorMessageBox errorMessage={error2} />
                ) : chartData2.length > 0 && chartTitle2.length > 0 ? (
                  <div className="box-body p-3">
                    <table className="min-w-full border border-pink-100 text-left">
                      <thead>
                        <tr className="bg-pink-50/70 border-b border-pink-100">
                          <th className="px-3 py-2 text-gray-700 font-bold text-left text-sm">Liquor Type</th>
                          <th className="px-3 py-2 text-gray-700 font-bold text-right text-sm">Bottle Count</th>
                        </tr>
                      </thead>
                      <tbody>
                        {chartTitle2.map((column, index) => {
                          const isTotal = column.field === 'total' || column.field === 'total1' || column.field === 'grand_total';
                          return (
                            <tr key={index} className={isTotal ? "bg-pink-100/50 border-b border-pink-100 font-bold" : "hover:bg-pink-50/30 border-b border-pink-100"}>
                              <td className={`px-3 py-2 text-gray-700 text-sm ${isTotal ? '' : 'border-r border-pink-100'}`}>{column.title}</td>
                              <td className="px-3 py-2 text-gray-900 text-right text-sm font-semibold">{chartData2[0]?.[column.field] || 0}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="box-body p-3 text-center text-gray-500 text-sm">No liquor data found</div>
                )}
              </div>
            </div>
          </Box>
        </Fade>
      </Box>

      {/* 4. District Wise Sales Live with Today/Yesterday Toggle */}
      <Box sx={{ px: 2, mt: 3, pb: 4 }}>
        <Fade in={true} timeout={1200}>
          <Box>
            <SectionTitle color="linear-gradient(135deg, rgba(79, 172, 254, 0.12) 0%, rgba(0, 242, 254, 0.12) 100%)">
              <LocationOnRoundedIcon sx={{ color: '#4facfe', fontSize: 18 }} />
              District Wise Sales Live
            </SectionTitle>
            <div style={{ marginTop: '8px' }}>
              {selectedDistrict === 0 ? (
                <div className="box" style={{ border: "none", boxShadow: "0 2px 12px rgba(102, 126, 234, 0.08)", borderRadius: "12px", overflow: "hidden", background: 'linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)' }}>
                  <div className='box-header flex flex-wrap items-center justify-between' style={{ background: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)", padding: "8px 16px" }}>
                    <Typography variant="subtitle2" fontWeight={600} sx={{ color: 'white', fontSize: '0.85rem' }}>
                      {isLoading3 ? 'Loading...' : pageTitle3 || "District Report"}
                    </Typography>
                    <MultiColorButton
                      key="district-toggle"
                      id="district-toggle-key"
                      label={toggleDays ? "Show Yesterday" : "Show Today"}
                      buttonColor="bg-white text-indigo-600 hover:bg-indigo-50 active:scale-95 w-auto min-w-24 m-0 text-xs px-3 py-1 shadow-md"
                      onClick={handleToggleDays}
                      icon={toggleDays ? <ReplyIcon sx={{ fontSize: 16 }} /> : <TodayIcon sx={{ fontSize: 16 }} />}
                    />
                  </div>
                  {isLoading3 ? (
                    <div className="box-body" style={{ padding: '20px' }}><Loader /></div>
                  ) : error3 ? (
                    <ErrorMessageBox errorMessage={error3} />
                  ) : (toggleDays ? allData3.length > 0 : chartData3.length > 0) ? (
                    <div style={{ padding: '8px' }}>
                      <MuiDataGrid
                        columns={columns3}
                        rows={toggleDays ? allData3 : chartData3}
                        pageTitle={pageTitle3}
                        isRefreshed={handleRefresh}
                      />
                    </div>
                  ) : (
                    <div className="box-body p-3 text-center text-gray-500 text-sm">No district data found</div>
                  )}
                </div>
              ) : selectedDistrict !== 0 && selectedShopNo === 0 ? (
                <div className="box" style={{ border: "none", boxShadow: "0 2px 12px rgba(102, 126, 234, 0.08)", borderRadius: "12px", overflow: "hidden", background: 'linear-gradient(135deg, #ffffff 0%, #ecfdf5 100%)' }}>
                  <div className='box-header flex flex-wrap items-center justify-between' style={{ background: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)", padding: "8px 16px" }}>
                    <Typography variant="subtitle2" fontWeight={600} sx={{ color: 'white', fontSize: '0.85rem' }}>
                      {isLoading4 ? 'Loading...' : pageTitle4 || "Shop Report"}
                    </Typography>
                    <MultiColorButton
                      key="shop-toggle"
                      id="shop-toggle-key"
                      label={toggleDays ? "Show Yesterday" : "Show Today"}
                      buttonColor="bg-white text-green-600 hover:bg-green-50 active:scale-95 w-auto min-w-24 m-0 text-xs px-3 py-1 shadow-md"
                      onClick={handleToggleDays}
                      icon={toggleDays ? <ReplyIcon sx={{ fontSize: 16 }} /> : <TodayIcon sx={{ fontSize: 16 }} />}
                    />
                  </div>
                  {isLoading4 ? (
                    <div className="box-body" style={{ padding: '20px' }}><Loader /></div>
                  ) : error4 ? (
                    <ErrorMessageBox errorMessage={error4} />
                  ) : (toggleDays ? allData4.length > 0 : chartData4.length > 0) ? (
                    <div style={{ padding: '8px' }}>
                      <MuiDataGrid
                        columns={columns4}
                        rows={toggleDays ? allData4 : chartData4}
                        pageTitle={pageTitle4}
                        isRefreshed={handleRefresh}
                      />
                    </div>
                  ) : (
                    <div className="box-body p-3 text-center text-gray-500 text-sm">No shop data found</div>
                  )}
                </div>
              ) : (
                <div className="box" style={{ border: "none", boxShadow: "0 2px 12px rgba(102, 126, 234, 0.08)", borderRadius: "12px", padding: "20px", textAlign: "center", background: 'linear-gradient(135deg, #ffffff 0%, #f8faff 100%)' }}>
                  <Typography variant="body2" color="textSecondary">
                    Select a district to view sales data
                  </Typography>
                </div>
              )}
            </div>
          </Box>
        </Fade>
      </Box>
    </div>
  );
};

ReportPage.layout = "Contentlayout";
export default ReportPage;
