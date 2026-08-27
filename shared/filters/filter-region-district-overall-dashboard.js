// shared/filters/filter-region-district-overall-dashboard.js
import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect, useRef, useCallback } from "react";
import "react-datepicker/dist/react-datepicker.css";
import MultiColorButton from "@/component/multicolorButton";
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';
import LocationCityIcon from '@mui/icons-material/LocationCity';
import { Box, Chip, Typography, Paper, Fade, Avatar, Button } from '@mui/material';
import { styled } from '@mui/material/styles';

// ---------------------------------------------------------------------------
// Styled components (unchanged)
// ---------------------------------------------------------------------------

const FilterContainer = styled(Paper)(() => ({
  padding: '18px 24px',
  borderRadius: '16px',
  background: 'linear-gradient(135deg, #f0f4ff 0%, #e8edff 100%)',
  boxShadow: '0 4px 20px rgba(102, 126, 234, 0.12), 0 1px 2px rgba(0, 0, 0, 0.02)',
  border: '1px solid rgba(102, 126, 234, 0.15)',
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: '10px',
  position: 'relative',
  overflow: 'visible',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '4px',
    background: 'linear-gradient(90deg, #667eea, #764ba2, #f093fb, #4facfe, #43e97b)',
    backgroundSize: '300% 100%',
    animation: 'gradientMove 4s ease infinite',
  },
  '@keyframes gradientMove': {
    '0%': { backgroundPosition: '0% 0%' },
    '50%': { backgroundPosition: '100% 0%' },
    '100%': { backgroundPosition: '0% 0%' },
  },
}));

const RegionButton = styled(Button)(({ active, gradient }) => ({
  borderRadius: '10px !important',
  padding: '8px 20px !important',
  minWidth: '100px !important',
  fontSize: '0.85rem !important',
  fontWeight: 600,
  textTransform: 'none',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  boxShadow: active ? '0 4px 16px rgba(102, 126, 234, 0.3)' : '0 2px 6px rgba(0, 0, 0, 0.04)',
  transform: active ? 'scale(1.03)' : 'scale(1)',
  background: active ? gradient : 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
  color: active ? 'white' : '#64748b',
  '&:hover': {
    transform: 'translateY(-2px) scale(1.02)',
    boxShadow: '0 6px 20px rgba(102, 126, 234, 0.25)',
    background: active ? gradient : 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%)',
  },
}));

const StyledSelect = styled(Select)(() => ({
  minWidth: '140px',
  width: '140px',
  maxWidth: '140px',
  flexShrink: 0,
  position: 'relative',
  '& .react-select__control': {
    borderRadius: '10px',
    borderColor: '#c7d2fe',
    minHeight: '42px',
    boxShadow: '0 2px 8px rgba(102, 126, 234, 0.08)',
    background: 'linear-gradient(135deg, #ffffff 0%, #f8faff 100%)',
    transition: 'all 0.3s ease',
    '&:hover': {
      borderColor: '#667eea',
      boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.15), 0 2px 8px rgba(102, 126, 234, 0.1)',
    },
    '&--is-focused': {
      borderColor: '#667eea',
      boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.2), 0 2px 12px rgba(102, 126, 234, 0.1)',
    },
  },
  '& .react-select__value-container': { padding: '2px 10px' },
  '& .react-select__indicator-separator': { display: 'none' },
  '& .react-select__dropdown-indicator': { padding: '6px', color: '#667eea' },
  '& .react-select__placeholder': { fontSize: '0.82rem', color: '#94a3b8', whiteSpace: 'nowrap' },
  '& .react-select__single-value': {
    fontSize: '0.85rem',
    fontWeight: 500,
    color: '#1e293b',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  '& .react-select__menu': {
    borderRadius: '10px',
    boxShadow: '0 8px 30px rgba(102, 126, 234, 0.15)',
    marginTop: '4px',
    overflow: 'hidden',
    zIndex: 9999,
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    background: 'white',
    minWidth: '200px',
  },
  '& .react-select__menu-list': { maxHeight: '300px', padding: '4px 0' },
  '& .react-select__option': {
    fontSize: '0.85rem',
    padding: '10px 16px',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    '&--is-focused': {
      background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.08) 0%, rgba(118, 75, 162, 0.08) 100%)',
    },
    '&--is-selected': {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
    },
  },
}));

const ActionButton = styled(MultiColorButton)({
  borderRadius: '10px !important',
  padding: '7px 20px !important',
  fontWeight: 600,
  textTransform: 'none',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  fontSize: '0.82rem !important',
  '&:hover': { transform: 'translateY(-2px) scale(1.02)' },
});

const FilterChip = styled(Chip)(() => ({
  borderRadius: '10px',
  fontWeight: 600,
  fontSize: '0.7rem',
  height: '30px',
  background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%)',
  border: '1px solid rgba(102, 126, 234, 0.2)',
  '& .MuiChip-label': { padding: '0 12px' },
}));

const StatusIndicator = styled(Chip)(({ status }) => ({
  borderRadius: '10px',
  fontWeight: 600,
  fontSize: '0.7rem',
  height: '30px',
  padding: '0 12px',
  ...(status === 'loading' && {
    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%)',
    color: '#667eea',
    border: '1px solid rgba(102, 126, 234, 0.25)',
    animation: 'pulse 1.5s ease-in-out infinite',
  }),
  ...(status === 'error' && {
    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(244, 63, 94, 0.12) 100%)',
    color: '#ef4444',
    border: '1px solid rgba(239, 68, 68, 0.25)',
  }),
  '@keyframes pulse': {
    '0%': { opacity: 1 },
    '50%': { opacity: 0.5 },
    '100%': { opacity: 1 },
  },
}));

// ---------------------------------------------------------------------------
// Region button colour palette
// ---------------------------------------------------------------------------
const regionColors = [
  { bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', shadow: 'rgba(102, 126, 234, 0.4)' },
  { bg: 'linear-gradient(135deg, #818cf8 0%, #a78bfa 100%)', shadow: 'rgba(129, 140, 248, 0.4)' },
  { bg: 'linear-gradient(135deg, #a78bfa 0%, #c084fc 100%)', shadow: 'rgba(167, 139, 250, 0.4)' },
  { bg: 'linear-gradient(135deg, #c084fc 0%, #e879f9 100%)', shadow: 'rgba(192, 132, 252, 0.4)' },
  { bg: 'linear-gradient(135deg, #e879f9 0%, #f472b6 100%)', shadow: 'rgba(232, 121, 249, 0.4)' },
  { bg: 'linear-gradient(135deg, #f472b6 0%, #fb7185 100%)', shadow: 'rgba(244, 114, 182, 0.4)' },
];

// ---------------------------------------------------------------------------
// Helper — fire onFilterChange
// ---------------------------------------------------------------------------
const buildFilterValues = (region, district, shop) => ({
  selectedRegion:   region   ? region.value   : 0,
  selectedDistrict: district ? district.value : 0,
  selectedShopNo:   shop     ? shop.value     : 0,
});

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
const AdvancedFilter = ({
  onFilterChange,
  loading,
  handleCancelFetch,
  initialRegion,
  initialDistrict,
}) => {
  const [selectedRegion,   setSelectedRegion]   = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedShop,     setSelectedShop]     = useState(null);

  const [regions,   setRegions]   = useState([]);
  const [districts, setDistricts] = useState([]);
  const [shops,     setShops]     = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error,     setError]     = useState('');

  const pendingShopChange = useRef(false);
  const onFilterChangeRef = useRef(onFilterChange);
  useEffect(() => { onFilterChangeRef.current = onFilterChange; }, [onFilterChange]);

  // ---------- localStorage role ids ----------
  const [srmId, setSrmId] = useState(null);
  const [dmId,  setDmId]  = useState(null);
  // Track whether role ids have been read from localStorage yet
  const [roleResolved, setRoleResolved] = useState(false);

  useEffect(() => {
    const storedSrmId = localStorage.getItem('srmId');
    const storedDmId  = localStorage.getItem('dmId');
    setSrmId(storedSrmId ? Number(storedSrmId) : null);
    setDmId (storedDmId  ? Number(storedDmId)  : null);
    setRoleResolved(true);
  }, []);

  // ---------------------------------------------------------------------------
  // Derived role flags (only valid after roleResolved)
  // ---------------------------------------------------------------------------
  // isSRM  → srmId has a non-zero value  → show only that region button + district + shop
  // isDM   → dmId  has a non-zero value  → auto-select district, show only shop dropdown
  // isAdmin → both null / zero           → show all region buttons + district + shop
  const isSRM   = roleResolved && srmId && srmId !== 0;
  const isDM    = roleResolved && dmId  && dmId  !== 0;

  // ---------- submit helper ----------
  const submitFilter = useCallback((region, district, shop) => {
    onFilterChangeRef.current(buildFilterValues(region, district, shop));
  }, []);

  // ---------- 1. Load regions ----------
  useEffect(() => {
    if (!roleResolved) return;

    const fetchRegions = async () => {
      setIsLoading(true);
      setError('');
      try {
        const data = await fetchDynamicData(9);
        if (data?.data) {
          const options = [
            { value: 0, label: 'All Regions' },
            ...data.data.map(item => ({ value: item.regionId, label: item.regionName, ...item })),
          ];
          setRegions(options);

          // Auto-select region based on role
          let autoRegion = options.find(r => r.value === 0); // default: All Regions

          if (isSRM) {
            // SRM: lock to their region
            autoRegion = options.find(r => r.value === srmId) || autoRegion;
          } else if (isDM) {
            // DM: we need regions list loaded so districts can be fetched,
            // but the region shown is whichever the district belongs to.
            // Default to "All Regions" so the district fetch (triggered by
            // the district useEffect) works correctly via p_regionId = 0.
            autoRegion = options.find(r => r.value === 0);
          } else if (initialRegion) {
            autoRegion = options.find(r => r.value === initialRegion) || autoRegion;
          }

          setSelectedRegion(autoRegion);
        }
      } catch (err) {
        setError('Failed to fetch regions.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRegions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleResolved, isSRM, isDM, srmId, initialRegion]);

  // ---------- 2. Load districts when region changes ----------
  useEffect(() => {
    if (!selectedRegion) {
      setDistricts([]);
      setSelectedDistrict(null);
      setShops([]);
      setSelectedShop(null);
      return;
    }

    const fetchDistricts = async () => {
      setIsLoading(true);
      setError('');
      try {
        const params = { p_regionId: Number(selectedRegion.value) };
        const data   = await fetchDynamicData(8, params);

        if (data?.data) {
          let options;

          if (isDM) {
            // DM: only expose their own district
            const matched = data.data.find(d => d.districtId === dmId);
            if (matched) {
              options = [
                { value: matched.districtId, label: matched.districtName, ...matched },
              ];
            }
          }

          if (!options) {
            options = [
              { value: 0, label: 'All Districts' },
              ...data.data.map(item => ({ value: item.districtId, label: item.districtName, ...item })),
            ];
          }

          setDistricts(options);

          // Auto-select district
          let autoDistrict;

          if (isDM) {
            // Lock to DM's district (first and only option)
            autoDistrict = options[0] || null;
          } else if (initialDistrict && initialDistrict !== 0) {
            autoDistrict = options.find(d => d.value === initialDistrict) || options.find(d => d.value === 0);
          } else {
            autoDistrict = options.find(d => d.value === 0) || null;
          }

          setSelectedDistrict(autoDistrict);
        }
      } catch (err) {
        setError('Failed to fetch districts.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDistricts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRegion, isDM, dmId, initialDistrict]);

  // ---------- 3. Load shops when district changes ----------
  useEffect(() => {
    if (!selectedDistrict || selectedDistrict.value === 0) {
      setShops([]);
      setSelectedShop(null);
      return;
    }

    const fetchShops = async () => {
      setIsLoading(true);
      setError('');
      try {
        const params = { p_districtId: Number(selectedDistrict.value) };
        const data   = await fetchDynamicData(11, params);

        if (data?.data) {
          const options = [
            { value: 0, label: 'All Shops' },
            ...data.data.map(item => ({
              value: Number(item.shopNo),
              label: `Shop ${item.shopNo}`,
              ...item,
            })),
          ];
          setShops(options);
          setSelectedShop(options.find(s => s.value === 0) || null);
        }
      } catch (err) {
        setError('Failed to fetch shops.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchShops();
  }, [selectedDistrict]);

  // ---------- 4. Auto-submit whenever region / district / shop settle ----------
  useEffect(() => {
    if (!selectedRegion || !selectedDistrict || isLoading) return;
    if (selectedDistrict.value !== 0 && !selectedShop) return;
    if (pendingShopChange.current) return;

    const shop = selectedDistrict.value === 0 ? { value: 0 } : selectedShop;
    submitFilter(selectedRegion, selectedDistrict, shop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRegion, selectedDistrict, selectedShop, isLoading]);

  // ---------- Handlers ----------

  const handleRegionSelection = (region) => {
    pendingShopChange.current = false;
    setSelectedRegion(region);
  };

  const handleDistrictSelection = (district) => {
    pendingShopChange.current = false;
    setSelectedDistrict(district);
    setSelectedShop(null);
    setShops([]);
  };

  const handleShopSelection = (shop) => {
    pendingShopChange.current = true;
    setSelectedShop(shop);
  };

  const handleSubmit = () => {
    pendingShopChange.current = false;
    const shop = selectedDistrict?.value === 0 ? { value: 0 } : selectedShop;
    submitFilter(selectedRegion, selectedDistrict, shop);
  };

  const isAllDefaults =
    selectedRegion?.value === 0 &&
    selectedDistrict?.value === 0;
  const submitButtonText = isAllDefaults ? 'Refresh' : 'Submit';

  // ---------------------------------------------------------------------------
  // Decide which region buttons to render
  //
  //  • isDM    → hide region buttons entirely (district is auto-locked)
  //  • isSRM   → show only the SRM's single region button (no "All Regions")
  //  • default → show "All Regions" + all specific region buttons
  // ---------------------------------------------------------------------------
  const regionButtonsToShow = (() => {
    if (isDM) return [];                                              // DM: no region buttons
    if (isSRM) return regions.filter(r => r.value === srmId);        // SRM: only their region
    return regions;                                                   // Admin: all regions
  })();

  // ---------------------------------------------------------------------------
  // Decide which dropdowns to render
  //
  //  • isDM    → districts list is hidden (auto-selected); show only shop dropdown
  //  • isSRM   → show district dropdown + shop dropdown
  //  • default → show district dropdown + shop dropdown
  // ---------------------------------------------------------------------------
  const showDistrictDropdown = !isDM && districts.length > 0 && selectedRegion;
  const showShopDropdown     = shops.length > 0 && selectedDistrict && selectedDistrict.value !== 0;

  return (
    <Fade in={true} timeout={400}>
      <FilterContainer elevation={0}>

        {/* Header row */}
        <Box display="flex" alignItems="center" gap={1.5} width="100%" mb={0.5}>
          <Avatar sx={{
            width: 32, height: 32,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
          }}>
            <LocationCityIcon sx={{ fontSize: 18, color: 'white' }} />
          </Avatar>
          <Typography variant="subtitle2" fontWeight={700} sx={{
            color: '#1e293b',
            fontSize: '0.9rem',
            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
            padding: '4px 14px',
            borderRadius: '8px',
            border: '1px solid rgba(102, 126, 234, 0.15)',
          }}>
            Filter Dashboard
          </Typography>

          {selectedRegion   && selectedRegion.value   !== 0 && <FilterChip label={`📍 ${selectedRegion.label}`}   size="small" />}
          {selectedDistrict && selectedDistrict.value !== 0 && <FilterChip label={`🏢 ${selectedDistrict.label}`} size="small" />}
          {selectedShop     && selectedShop.value     !== 0 && <FilterChip label={`🏪 ${selectedShop.label}`}     size="small" />}
        </Box>

        {/* ── Region buttons ─────────────────────────────────────────────────
            Admin → All Regions + individual region buttons
            SRM   → only their region button
            DM    → nothing rendered here
        ──────────────────────────────────────────────────────────────────── */}
        {regionButtonsToShow.length > 0 && (
          <Box display="flex" alignItems="center" gap={1} flexWrap="wrap" flexShrink={0}>

            {/* "All Regions" button — rendered once, only for Admin (not SRM/DM) */}
            {!isSRM && !isDM && (() => {
              const allRegion = regions.find(r => r.value === 0);
              if (!allRegion) return null;
              const isActive = selectedRegion?.value === 0;
              return (
                <RegionButton
                  key="all"
                  variant="contained"
                  active={isActive}
                  gradient="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                  onClick={() => handleRegionSelection(allRegion)}
                  sx={{
                    background: isActive
                      ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                      : 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)',
                    color: isActive ? 'white' : '#4338ca',
                    boxShadow: isActive
                      ? '0 4px 16px rgba(102, 126, 234, 0.4)'
                      : '0 1px 4px rgba(0,0,0,0.04)',
                    border: '1px solid rgba(102, 126, 234, 0.15)',
                  }}
                >
                  All Regions
                </RegionButton>
              );
            })()}

            {/* Specific region buttons — exclude value:0 to avoid any duplicate */}
            {regionButtonsToShow
              .filter(r => r.value !== 0)
              .map((region, index) => {
                const isActive   = selectedRegion?.value === region.value;
                const colorIndex = regions.filter(r => r.value !== 0).findIndex(r => r.value === region.value);
                const colors     = regionColors[(colorIndex >= 0 ? colorIndex : index) % regionColors.length];

                return (
                  <RegionButton
                    key={region.value}
                    variant="contained"
                    active={isActive}
                    gradient={colors.bg}
                    onClick={() => !isSRM && handleRegionSelection(region)}
                    sx={{
                      background: isActive ? colors.bg : 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
                      color: isActive ? 'white' : '#64748b',
                      boxShadow: isActive ? `0 4px 16px ${colors.shadow}` : '0 1px 4px rgba(0,0,0,0.04)',
                      cursor: isSRM ? 'default' : 'pointer',
                    }}
                  >
                    {region.label}
                  </RegionButton>
                );
              })}

          </Box>
        )}

        {/* ── District dropdown ───────────────────────────────────────────────
            Hidden for DM (their district is auto-selected silently).
            Visible for Admin and SRM.
        ──────────────────────────────────────────────────────────────────── */}
        {showDistrictDropdown && (
          <Box minWidth="140px" maxWidth="140px" flexShrink={0}>
            <StyledSelect
              classNamePrefix="react-select"
              value={selectedDistrict}
              onChange={handleDistrictSelection}
              options={districts}
              placeholder="Select District"
              isClearable={false}
              isSearchable={true}
              menuPortalTarget={null}
              menuPosition="absolute"
            />
          </Box>
        )}

        {/* ── Shop dropdown ────────────────────────────────────────────────────
            Visible for all roles whenever a specific district is selected.
            For DM this is the ONLY visible filter control.
        ──────────────────────────────────────────────────────────────────── */}
        {showShopDropdown && (
          <Box minWidth="140px" maxWidth="140px" flexShrink={0}>
            <StyledSelect
              classNamePrefix="react-select"
              value={selectedShop}
              onChange={handleShopSelection}
              options={shops}
              placeholder="Select Shop"
              isClearable={false}
              isSearchable={true}
              menuPortalTarget={null}
              menuPosition="absolute"
            />
          </Box>
        )}

        {/* Action buttons */}
        <Box display="flex" alignItems="center" gap={1} ml="auto" flexShrink={0}>
          {isLoading && <StatusIndicator status="loading" label="Loading..." size="small" />}
          {error     && <StatusIndicator status="error"   label={error}       size="small" />}

          <ActionButton
            id="submit-filter"
            label={submitButtonText}
            buttonColor={
              submitButtonText === 'Refresh'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-6 py-1.5 rounded-xl shadow-lg shadow-indigo-200 hover:shadow-xl transition-all'
                : 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white px-6 py-1.5 rounded-xl shadow-lg shadow-emerald-200 hover:shadow-xl transition-all'
            }
            onClick={handleSubmit}
            loading={loading}
            icon={
              submitButtonText === 'Refresh'
                ? <RefreshRoundedIcon sx={{ fontSize: 20 }} />
                : <AdsClickRoundedIcon sx={{ fontSize: 20 }} />
            }
          />

          {loading && (
            <ActionButton
              id="cancel-submit"
              label="Cancel"
              buttonColor="bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white px-5 py-1.5 rounded-xl shadow-lg shadow-red-200 hover:shadow-xl transition-all"
              onClick={handleCancelFetch}
              disabled={!loading}
              icon={<CancelIcon sx={{ fontSize: 20 }} />}
            />
          )}
        </Box>

      </FilterContainer>
    </Fade>
  );
};

export default AdvancedFilter;
