"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';

export default function ReportsPage() {
  const router = useRouter();
  const [reportModules, setReportModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleId, setRoleId] = useState('');
  const [userName, setUserName] = useState('');
  const [activeModule, setActiveModule] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [canGoBack, setCanGoBack] = useState(false);
  
  const mainContentRef = React.useRef(null);
  const lastOpenedReportRef = useRef({ path: null, timestamp: 0 });

  useEffect(() => {
    loadReportsData();
    // Check if we can go back when component mounts
    setCanGoBack(history.length > 1);
  }, []);

  const loadReportsData = async () => {
    try {
      setLoading(true);
      setIsRefreshing(true);
      
      const storedRoleId = localStorage.getItem('roleId');
      const storedUserName = localStorage.getItem('currentUser');
      
      setRoleId(storedRoleId || 'N/A');
      setUserName(storedUserName || 'User');
      
      if (storedRoleId) {
        const params = { p_roleId: storedRoleId };
        const response = await fetchDynamicData(24, params);
        
        if (response?.data) {
          const allReports = extractReportModules(response.data);
          setReportModules(allReports);
          
          if (allReports.length > 0 && !activeModule) {
            setActiveModule(allReports[0].id);
          }
        }
      }
    } catch (error) {
      console.error('Error loading reports:', error);
      setReportModules([]);
    } finally {
      setLoading(false);
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const extractReportModules = (menuData) => {
    const reportModules = [];
    
    menuData.forEach(section => {
      if (section.Items && Array.isArray(section.Items)) {
        section.Items.forEach(item => {
          if (item.children && Array.isArray(item.children) && 
              item.children.some(child => child.type === "link" && child.path)) {
            
            const isReportModule = item.title.toLowerCase().includes('report') || 
                                   item.children.some(child => 
                                     child.title.toLowerCase().includes('report') ||
                                     child.path.toLowerCase().includes('report')
                                   );
            
            if (isReportModule) {
              // Determine module icon based on title
              const moduleIcon = getModuleIcon(item.title);
              
              reportModules.push({
                id: item.id || `module-${Date.now()}-${Math.random()}`,
                title: item.title,
                icon: moduleIcon,
                color: getModuleColor(item.title),
                description: `Contains ${item.children.length} report${item.children.length !== 1 ? 's' : ''}`,
                reports: item.children.map(child => ({
                  id: child.id || `report-${Date.now()}-${Math.random()}`,
                  title: child.title,
                  path: child.path,
                  icon: getReportIcon(child.title),
                  color: getReportColor(child.title),
                  moduleId: child.moduleId,
                  orderIndex: child.orderIndex,
                  category: child.category || 'General',
                  lastAccessed: child.lastAccessed || null
                }))
              });
            }
          }
        });
      }
    });
    
    return reportModules;
  };

  const getModuleIcon = (title) => {
    const titleLower = title.toLowerCase();
    if (titleLower.includes('financial')) return 'ri-pie-chart-2-fill';
    if (titleLower.includes('sales')) return 'ri-line-chart-fill';
    if (titleLower.includes('customer')) return 'ri-user-heart-fill';
    if (titleLower.includes('inventory')) return 'ri-store-2-fill';
    if (titleLower.includes('hr') || titleLower.includes('human')) return 'ri-team-fill';
    if (titleLower.includes('performance')) return 'ri-bar-chart-fill';
    if (titleLower.includes('analytics')) return 'ri-dashboard-fill';
    if (titleLower.includes('audit')) return 'ri-shield-check-fill';
    return 'ri-folder-chart-fill';
  };

  const getModuleColor = (title) => {
    const titleLower = title.toLowerCase();
    if (titleLower.includes('financial')) return 'from-blue-500 to-cyan-500';
    if (titleLower.includes('sales')) return 'from-purple-500 to-pink-500';
    if (titleLower.includes('customer')) return 'from-green-500 to-emerald-500';
    if (titleLower.includes('inventory')) return 'from-orange-500 to-amber-500';
    if (titleLower.includes('hr') || titleLower.includes('human')) return 'from-indigo-500 to-violet-500';
    if (titleLower.includes('performance')) return 'from-rose-500 to-red-500';
    return 'from-blue-500 to-purple-500';
  };

  const getReportIcon = (title) => {
    const titleLower = title.toLowerCase();
    if (titleLower.includes('summary')) return 'ri-file-text-fill';
    if (titleLower.includes('detail')) return 'ri-file-list-fill';
    if (titleLower.includes('analytics')) return 'ri-bar-chart-2-fill';
    if (titleLower.includes('comparison')) return 'ri-exchange-fill';
    if (titleLower.includes('trend')) return 'ri-trending-up-fill';
    if (titleLower.includes('forecast')) return 'ri-lightbulb-fill';
    if (titleLower.includes('dashboard')) return 'ri-dashboard-3-fill';
    return 'ri-file-chart-fill';
  };

  const getReportColor = (title) => {
    const colors = [
      'from-blue-400 to-cyan-400',
      'from-purple-400 to-pink-400',
      'from-green-400 to-emerald-400',
      'from-orange-400 to-amber-400',
      'from-indigo-400 to-violet-400',
      'from-rose-400 to-red-400',
      'from-teal-400 to-emerald-400'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const handleReportClick = (path, reportTitle, event) => {
    if (!path) return;

    // Prevent opening same report multiple times within 1 second
    const currentTime = Date.now();
    const timeSinceLastOpen = currentTime - lastOpenedReportRef.current.timestamp;
    const isSameReport = lastOpenedReportRef.current.path === path;
    
    if (isSameReport && timeSinceLastOpen < 1000) {
      console.log('Report already opened recently, ignoring click');
      return;
    }

    // Update last opened report
    lastOpenedReportRef.current = {
      path,
      timestamp: currentTime
    };

    // Add visual feedback before navigation
    const button = event.currentTarget;
    button.classList.add('scale-95');
    
    // Fix: Ensure the path is properly formatted
    let formattedPath = path;
    
    // If path doesn't start with /, add it
    if (!formattedPath.startsWith('/')) {
      formattedPath = '/' + formattedPath;
    }
    
    // If path contains query parameters, handle them properly
    if (formattedPath.includes('?')) {
      // Remove any extra spaces or invalid characters
      formattedPath = formattedPath.replace(/\s+/g, '');
    }
    
    console.log('Navigating to:', formattedPath, 'Report:', reportTitle);
    
    setTimeout(() => {
      // Use replace instead of push to prevent adding duplicate entries to history
      router.push(formattedPath);
    }, 150);
  };

  const handleBackClick = () => {
    if (history.length > 1) {
      router.back();
    } else {
      // If no history, go to default page
      router.push('/dashboard');
    }
  };

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleModuleClick = (moduleId) => {
    setActiveModule(moduleId);
    setTimeout(() => {
      scrollToTop();
    }, 10);
  };

  const filteredReports = activeModule 
    ? reportModules.find(m => m.id === activeModule)?.reports?.filter(report => 
        report.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.category.toLowerCase().includes(searchQuery.toLowerCase())
      ) || []
    : [];

  const totalReportsCount = reportModules.reduce((total, module) => total + module.reports.length, 0);
  const activeModuleData = reportModules.find(m => m.id === activeModule);

  // Debug function to check report paths
  const debugReportPaths = () => {
    console.log('=== REPORT PATHS DEBUG ===');
    reportModules.forEach(module => {
      console.log(`Module: ${module.title}`);
      module.reports.forEach(report => {
        console.log(`  - ${report.title}: ${report.path}`);
      });
    });
  };

  // Add debugging button in development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      debugReportPaths();
    }
  }, [reportModules]);

  return (
    <div className="min-h-screen bg-gradient-to-r from-violet-500 to-indigo-600 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-violet-400 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500 rounded-full blur-3xl opacity-20"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-400 rounded-full blur-3xl opacity-10"></div>
      </div>

      {/* Header */}
      <header className="relative bg-white/95 backdrop-blur-xl border-b border-slate-200 shadow-2xl">
        <div className="w-full px-6 lg:px-10">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              {/* Back Button */}
              <button
                onClick={handleBackClick}
                className={`relative p-3 rounded-xl transition-all duration-300 ${
                  canGoBack 
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-700 text-white shadow-lg hover:shadow-xl hover:scale-105' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
                title={canGoBack ? "Go back to previous page" : "No previous page"}
                disabled={!canGoBack}
              >
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-indigo-600 rounded-xl blur opacity-0 hover:opacity-20 transition duration-300"></div>
                <i className="ri-arrow-left-line text-lg"></i>
              </button>

              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-700 rounded-2xl blur-lg opacity-30"></div>
                <div className="relative bg-gradient-to-r from-violet-700 to-indigo-700 p-3 rounded-2xl shadow-lg">
                  <i className="ri-dashboard-3-fill text-2xl text-white"></i>
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-800 flex items-center">
                  <span className="bg-gradient-to-r from-violet-700 to-indigo-700 bg-clip-text text-transparent">
                     Dashboard Report List
                  </span>
                  <span className="ml-3 px-3 py-1 bg-gradient-to-r from-violet-100 to-indigo-100 border border-violet-200 rounded-full text-xs text-violet-700 font-semibold">
                    PRO
                  </span>
                </h1>
                <p className="text-slate-700">
                  <span className="font-semibold text-slate-800">{userName}</span> • 
                  <span className="ml-2 text-indigo-700 font-medium">Role: {roleId}</span>
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-400 to-indigo-500 rounded-xl blur opacity-0 group-hover:opacity-20 transition duration-300"></div>
                <div className="relative bg-white/95 backdrop-blur-sm border border-slate-300 rounded-xl px-4 py-2 flex items-center space-x-3 shadow-sm">
                  <i className="ri-search-line text-slate-500"></i>
                  <input
                    type="text"
                    placeholder="Search reports..."
                    value={searchQuery}
                    onChange={handleSearch}
                    className="bg-transparent border-none focus:outline-none text-slate-800 placeholder-slate-600 w-48"
                    disabled={!activeModule || loading}
                  />
                  <div className="h-6 w-px bg-slate-300"></div>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="text-slate-500 hover:text-slate-700 transition-colors"
                  >
                    <i className="ri-close-line"></i>
                  </button>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-3 rounded-xl transition-all ${viewMode === 'grid' 
                    ? 'bg-gradient-to-r from-violet-700 to-indigo-700 text-white shadow-lg' 
                    : 'bg-white text-slate-600 hover:text-slate-800 border border-slate-300 shadow-sm'
                  }`}
                >
                  <i className="ri-grid-fill"></i>
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-3 rounded-xl transition-all ${viewMode === 'list' 
                    ? 'bg-gradient-to-r from-violet-700 to-indigo-700 text-white shadow-lg' 
                    : 'bg-white text-slate-600 hover:text-slate-800 border border-slate-300 shadow-sm'
                  }`}
                >
                  <i className="ri-list-check"></i>
                </button>
                <button
                  onClick={loadReportsData}
                  className={`relative p-3 rounded-xl transition-all ${isRefreshing ? 'animate-spin' : ''} 
                    bg-gradient-to-r from-violet-700 to-indigo-700 text-white shadow-lg hover:shadow-xl hover:scale-105`}
                  title="Refresh Reports"
                >
                  <i className="ri-refresh-fill"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="relative w-full px-4 lg:px-8 py-8" ref={mainContentRef}>
        {/* Stats Cards with Glow Effect */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {[
            { 
              title: "Report Modules", 
              value: reportModules.length, 
              icon: "ri-folders-fill",
              gradient: "from-violet-600 to-indigo-600",
              bg: "bg-gradient-to-br from-violet-50 to-indigo-50"
            },
            { 
              title: "Total Reports", 
              value: totalReportsCount, 
              icon: "ri-file-chart-fill",
              gradient: "from-purple-600 to-indigo-600",
              bg: "bg-gradient-to-br from-purple-50 to-indigo-50"
            },
            { 
              title: "Access Level", 
              value: roleId, 
              icon: "ri-shield-keyhole-fill",
              gradient: "from-indigo-600 to-violet-600",
              bg: "bg-gradient-to-br from-indigo-50 to-violet-50"
            }
          ].map((stat, idx) => (
            <div key={idx} className="group relative">
              <div className={`absolute -inset-0.5 ${stat.bg} rounded-2xl blur opacity-0 group-hover:opacity-70 transition duration-300`}></div>
              <div className="relative bg-white/95 backdrop-blur-sm border border-slate-200 rounded-2xl p-6 hover:border-slate-300 transition-all duration-300 shadow-lg hover:shadow-xl">
                <div className="flex items-center">
                  <div className={`relative p-4 rounded-xl bg-gradient-to-r ${stat.gradient} shadow-lg`}>
                    <i className={`${stat.icon} text-xl text-white`}></i>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-slate-700 font-medium">{stat.title}</p>
                    <p className={`text-2xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                    <i className="ri-arrow-right-up-line text-xl text-slate-400"></i>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Container */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Report Modules Sidebar Card */}
          <div className="lg:w-1/4">
            <div className="relative bg-white/95 backdrop-blur-sm border border-slate-200 rounded-3xl shadow-2xl overflow-hidden h-full">
              <div className="p-6 h-full">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                    <i className="ri-stack-fill mr-3 text-indigo-600"></i>
                    Modules
                  </h3>
                  <span className="px-3 py-1 bg-violet-50 rounded-full text-xs text-violet-700 font-semibold">
                    {reportModules.length} available
                  </span>
                </div>
                <div className="space-y-3 h-[480px] overflow-y-auto pr-2 custom-scrollbar">
                  {reportModules.map(module => (
                    <button
                      key={module.id}
                      onClick={() => handleModuleClick(module.id)}
                      className={`group w-full text-left p-4 rounded-xl transition-all duration-300 relative overflow-hidden ${
                        activeModule === module.id
                          ? 'bg-gradient-to-r from-violet-50 to-indigo-50 border border-violet-300 shadow-lg shadow-violet-200/30'
                          : 'bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {/* Background Glow Effect */}
                      {activeModule === module.id && (
                        <div className="absolute inset-0 bg-gradient-to-r from-violet-100/20 to-indigo-100/20"></div>
                      )}
                      
                      <div className="relative z-10 flex items-center">
                        <div className={`p-3 rounded-lg shadow-sm ${
                          activeModule === module.id 
                            ? `bg-gradient-to-r ${module.color} shadow-md` 
                            : 'bg-slate-100 group-hover:bg-slate-200'
                        }`}>
                          <i className={`${module.icon} ${
                            activeModule === module.id ? 'text-white' : 'text-indigo-600'
                          }`}></i>
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="font-medium text-slate-800">{module.title}</div>
                          <div className={`text-sm mt-1 ${
                            activeModule === module.id ? 'text-indigo-700' : 'text-slate-600 group-hover:text-slate-700'
                          }`}>
                            {module.description}
                          </div>
                        </div>
                        <div className={`flex flex-col items-end ${
                          activeModule === module.id ? 'text-indigo-600' : 'text-slate-500 group-hover:text-slate-600'
                        }`}>
                          <div className="text-xs font-semibold">
                            {module.reports.length}
                          </div>
                          <div className="text-xs">reports</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Reports Container Card */}
          <div className="lg:w-3/4">
            <div className="relative bg-white/95 backdrop-blur-sm border border-slate-200 rounded-3xl shadow-2xl overflow-hidden h-[600px]">
              <div className="p-8 h-full">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="relative">
                      <div className="w-24 h-24 border-4 border-violet-200 rounded-full"></div>
                      <div className="absolute top-0 left-0 w-24 h-24 border-4 border-violet-600 border-t-transparent rounded-full animate-spin"></div>
                      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <i className="ri-dashboard-3-fill text-3xl text-indigo-500"></i>
                      </div>
                    </div>
                    <p className="mt-8 text-lg text-slate-800 font-semibold">Loading Intelligence Data</p>
                    <p className="text-slate-700 text-sm mt-2">Fetching reports for Role ID: {roleId}</p>
                  </div>
                ) : !activeModule ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="relative mb-8">
                      <div className="w-40 h-40 bg-gradient-to-r from-violet-100 to-indigo-100 rounded-full"></div>
                      <i className="ri-dashboard-fill absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-6xl text-indigo-500"></i>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-4">Select an Intelligence Module</h3>
                    <p className="text-slate-700 text-center max-w-md">
                      Choose a module from the panel to access comprehensive reports and analytics
                    </p>
                  </div>
                ) : filteredReports.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="relative mb-8">
                      <div className="w-40 h-40 bg-gradient-to-r from-purple-100 to-indigo-100 rounded-full"></div>
                      <i className="ri-file-search-fill absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-6xl text-violet-500"></i>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-4">
                      {searchQuery ? 'No Intelligence Found' : 'Module Empty'}
                    </h3>
                    <p className="text-slate-700 mb-8">
                      {searchQuery ? `No results for "${searchQuery}"` : 'No reports available in this module'}
                    </p>
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="px-6 py-3 bg-gradient-to-r from-violet-700 to-indigo-700 text-white rounded-xl hover:shadow-lg transition-all duration-300 shadow-md"
                      >
                        Clear Search
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex flex-col">
                    {/* Module Header */}
                    <div className="mb-8">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center">
                            <div className={`p-3 rounded-xl bg-gradient-to-r ${activeModuleData?.color} shadow-lg mr-4`}>
                              <i className={activeModuleData?.icon + ' text-white'}></i>
                            </div>
                            <div>
                              <h2 className="text-2xl font-bold text-slate-800">{activeModuleData?.title}</h2>
                              <div className="flex items-center mt-2 space-x-4">
                                <span className="text-sm text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full font-medium">
                                  {filteredReports.length} report{filteredReports.length !== 1 ? 's' : ''}
                                </span>
                                <span className="text-sm text-slate-700">
                                  Role Access: <span className="text-indigo-700 font-medium">{roleId}</span>
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="text-right">
                            <div className="text-xs text-slate-700">Total Reports</div>
                            <div className="text-lg font-bold text-slate-800">{totalReportsCount}</div>
                          </div>
                          <div className="h-10 w-px bg-slate-300"></div>
                          <div className="text-sm text-slate-700">
                            <i className="ri-filter-line mr-2"></i>
                            Filtered: {filteredReports.length}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Reports Grid/List */}
                    <div className={`flex-1 overflow-y-auto pr-2 custom-scrollbar ${
                      viewMode === 'grid' 
                        ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                        : 'space-y-4'
                    }`}>
                      {filteredReports.map((report, index) => (
                        <div
                          key={report.id}
                          onClick={(e) => handleReportClick(report.path, report.title, e)}
                          className={`group relative bg-gradient-to-br from-white to-slate-50 border border-slate-200 rounded-2xl 
                            transition-all duration-300 cursor-pointer hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-200/30
                            ${viewMode === 'grid' ? 'p-6' : 'p-5'} ${viewMode === 'list' ? 'flex items-center' : ''}`}
                        >
                          {/* Glow Effect */}
                          <div className="absolute inset-0 bg-gradient-to-r from-indigo-50 to-violet-50 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          
                          <div className={`relative z-10 ${viewMode === 'list' ? 'flex items-center w-full' : ''}`}>
                            <div className={`${viewMode === 'list' ? 'mr-4' : 'mb-4'}`}>
                              <div className={`p-3 rounded-xl bg-gradient-to-r ${report.color} shadow-md 
                                ${viewMode === 'list' ? 'w-12 h-12 flex items-center justify-center' : ''}`}>
                                <i className={`${report.icon} text-white ${viewMode === 'list' ? 'text-lg' : 'text-xl'}`}></i>
                              </div>
                            </div>
                            
                            <div className={`flex-1 ${viewMode === 'grid' ? 'mb-4' : ''}`}>
                              <div className="flex justify-between items-start">
                                <div>
                                  <h4 className={`font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors
                                    ${viewMode === 'grid' ? 'text-lg mb-2' : 'text-base'}`}>
                                    {report.title}
                                  </h4>
                                  {viewMode === 'grid' && report.moduleId && (
                                    <div className="flex items-center space-x-3 mt-3">
                                      <span className="text-xs text-slate-700 bg-slate-100 px-2 py-1 rounded">
                                        Module: {report.moduleId}
                                      </span>
                                      <span className="text-xs text-slate-700 bg-slate-100 px-2 py-1 rounded">
                                        {report.category}
                                      </span>
                                    </div>
                                  )}
                                </div>
                                {viewMode === 'list' && (
                                  <div className="flex items-center space-x-3">
                                    <span className="text-xs text-slate-700 bg-slate-100 px-2 py-1 rounded">
                                      {report.category}
                                    </span>
                                    <span className="text-xs text-indigo-600 font-medium">
                                      Order: {report.orderIndex || 'N/A'}
                                    </span>
                                  </div>
                                )}
                              </div>
                              
                              {viewMode === 'grid' && (
                                <div className="mt-4 pt-4 border-t border-slate-100">
                                  <div className="flex justify-between items-center">
                                    <div className="text-sm text-slate-700">
                                      Order: {report.orderIndex || 'N/A'}
                                    </div>
                                    <div className="flex items-center text-indigo-600 group-hover:text-indigo-700">
                                      <span className="text-sm font-medium mr-2">Open Intelligence</span>
                                      <i className="ri-arrow-right-line transition-transform group-hover:translate-x-1"></i>
                                    </div>
                                  </div>
                                </div>
                              )}
                              
                              {viewMode === 'list' && (
                                <div className="mt-2 flex items-center justify-between">
                                  <div className="flex items-center space-x-4 text-sm text-slate-700">
                                    <span>Module ID: {report.moduleId}</span>
                                    <span>•</span>
                                    <span>Order: {report.orderIndex || 'N/A'}</span>
                                  </div>
                                  <div className="flex items-center text-indigo-600">
                                    <span className="text-sm font-medium mr-2">Access Report</span>
                                    <i className="ri-arrow-right-line"></i>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative mt-12 border-t border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="w-full px-6 lg:px-10 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              <div className="flex items-center">
                <div className="p-2 rounded-lg bg-gradient-to-r from-violet-700 to-indigo-700 shadow-md mr-3">
                  <i className="ri-dashboard-3-fill text-white"></i>
                </div>
                <div>
                  <p className="text-sm text-slate-800 font-semibold">Intelligence Dashboard v2.0</p>
                  <p className="text-xs text-slate-700">Advanced Analytics Platform • Role: {roleId}</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-sm text-slate-700">
                <i className="ri-bar-chart-box-fill mr-2"></i>
                {totalReportsCount} intelligence reports across {reportModules.length} modules
              </div>
              <button
                onClick={() => window.location.reload()}
                className="text-sm text-indigo-700 hover:text-indigo-800 flex items-center transition-colors"
              >
                <i className="ri-refresh-fill mr-2"></i> Refresh Session
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Action Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 group"
        aria-label="Scroll to top"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full blur-lg opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
        <div className="relative w-14 h-14 bg-gradient-to-r from-violet-700 to-indigo-700 text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 transition-all duration-300">
          <i className="ri-arrow-up-line text-xl"></i>
        </div>
      </button>

      {/* Debug button (visible only in development) */}
      {process.env.NODE_ENV === 'development' && (
        <button
          onClick={debugReportPaths}
          className="fixed bottom-8 left-8 bg-red-500 text-white p-3 rounded-full shadow-lg hover:bg-red-600 transition-all z-50"
          title="Debug Report Paths"
        >
          <i className="ri-bug-line"></i>
        </button>
      )}

      {/* Custom Scrollbar Styles */}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(203, 213, 225, 0.3);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #8b5cf6, #4f46e5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #7c3aed, #4338ca);
        }
      `}</style>
    </div>
  );
}
