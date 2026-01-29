
import React, { useMemo, useState } from 'react';
import { 
  Box, Typography, Card, CardContent, Button, Stack, 
  ToggleButtonGroup, ToggleButton, Chip,
  Paper, Avatar, Tooltip, Zoom
} from '@mui/material';
import { Grievance, GrievanceStatus, GrievanceChannel } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer, 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  Legend, Cell, ComposedChart, Line
} from 'recharts';
import { DEPARTMENTS } from '../constants';

interface AnalyticsOverviewProps {
  activeTab: string;
  grievances: Grievance[];
}

type MetricType = 'RESOLVED' | 'PENDING' | 'ESCALATED';

/**
 * Centroid coordinates mapped to the specific Gujarat image dimensions.
 * Using pixel-perfect percentage anchoring.
 */
const DISTRICT_MOCK_STATS: Record<string, { resolved: number, pending: number, escalated: number, x: number, y: number }> = {
  'Kutch': { resolved: 3200, pending: 950, escalated: 180, x: 150, y: 280 },
  'Banaskantha': { resolved: 2800, pending: 1100, escalated: 340, x: 405, y: 140 },
  'Ahmedabad': { resolved: 14250, pending: 3402, escalated: 842, x: 470, y: 315 },
  'Gandhinagar': { resolved: 5400, pending: 840, escalated: 120, x: 510, y: 265 },
  'Rajkot': { resolved: 7200, pending: 1980, escalated: 410, x: 300, y: 405 },
  'Jamnagar': { resolved: 3100, pending: 890, escalated: 150, x: 220, y: 400 },
  'Junagadh': { resolved: 2900, pending: 760, escalated: 210, x: 250, y: 510 },
  'Bhavnagar': { resolved: 4800, pending: 1200, escalated: 280, x: 420, y: 485 },
  'Surat': { resolved: 11200, pending: 2100, escalated: 540, x: 600, y: 520 },
  'Vadodara': { resolved: 8400, pending: 1540, escalated: 320, x: 605, y: 390 },
  'Surendranagar': { resolved: 8400, pending: 1540, escalated: 320, x: 400, y: 315 },
  'Amreli': { resolved: 4800, pending: 1200, escalated: 280, x: 350, y: 495 },
};

const AnalyticsOverview: React.FC<AnalyticsOverviewProps> = ({ activeTab, grievances }) => {
  const [activeMetric, setActiveMetric] = useState<MetricType>('ESCALATED');
  const [showCoordinates, setShowCoordinates] = useState(false);

  const channelColors: Record<string, string> = {
    CALL: '#3b82f6',
    WEB: '#8b5cf6',
    WHATSAPP: '#10b981',
    CM_HELPLINE: '#f97316'
  };

  const stats = useMemo(() => ({
    total: 482901,
    resolved: 443122,
    rate: 91.7
  }), []);

  const renderMapTooltip = (name: string) => {
    const data = DISTRICT_MOCK_STATS[name];
    if (!data) return null;
    return (
      <Box sx={{ p: 2.5, minWidth: 220 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
           <i className="fa-solid fa-location-dot text-blue-400"></i>
           <Typography variant="h6" sx={{ fontWeight: 900, color: 'white', letterSpacing: -0.5 }}>{name}</Typography>
        </Box>
        <Stack spacing={2}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2 }}>
            <Typography sx={{ fontSize: '11px', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Resolved</Typography>
            <Typography sx={{ fontSize: '14px', fontWeight: 950, color: '#10b981' }}>{data.resolved.toLocaleString()}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2 }}>
            <Typography sx={{ fontSize: '11px', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Pending</Typography>
            <Typography sx={{ fontSize: '14px', fontWeight: 950, color: '#f59e0b' }}>{data.pending.toLocaleString()}</Typography>
          </Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2 }}>
            <Typography sx={{ fontSize: '11px', fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase' }}>Escalated</Typography>
            <Typography sx={{ fontSize: '14px', fontWeight: 950, color: '#ef4444' }}>{data.escalated.toLocaleString()}</Typography>
          </Box>
        </Stack>
      </Box>
    );
  };

  const InteractiveMap = () => {
    const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
      if (!showCoordinates) return;
      const svg = e.currentTarget;
      const rect = svg.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 600;
      const y = ((e.clientY - rect.top) / rect.height) * 700;
      console.log(`Clicked at: x: ${Math.round(x)}, y: ${Math.round(y)}`);
    };

    return (
      <Box sx={{ 
        position: 'relative', 
        width: '100%', 
        height: '100%', 
        bgcolor: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <svg 
          viewBox="0 0 600 700" 
          style={{ 
            width: '95%', 
            height: '95%',
            maxWidth: '1200px',
            maxHeight: '880px',
            display: 'block',
            cursor: showCoordinates ? 'crosshair' : 'default'
          }}
          preserveAspectRatio="xMidYMid meet"
          onClick={handleSvgClick}
        >
          {/* Background Image */}
          <image
            href="https://www.collidu.com/media/catalog/product/img1/9/8/9807a3638c6d3a3e8b61f20294fbeaa05f4535e3180f276cc4d6f109dbee4c07/gujarat-map-slide1.png"
            x="-200"
            y="0"
            width="1100"
            height="700"
            preserveAspectRatio="xMidYMid meet"
            style={{ opacity: 1 }}
          />
          
          {/* Grid lines for debugging */}
          {showCoordinates && (
            <g opacity="0.3">
              {[...Array(7)].map((_, i) => (
                <line key={`v${i}`} x1={i * 100} y1="0" x2={i * 100} y2="700" stroke="#ff0000" strokeWidth="1" />
              ))}
              {[...Array(8)].map((_, i) => (
                <line key={`h${i}`} x1="0" y1={i * 100} x2="600" y2={i * 100} stroke="#ff0000" strokeWidth="1" />
              ))}
            </g>
          )}
          
          {/* District Markers */}
          {Object.entries(DISTRICT_MOCK_STATS).map(([name, data]) => {
            const markerColor = activeMetric === 'ESCALATED' ? '#ef4444' : activeMetric === 'PENDING' ? '#f59e0b' : '#10b981';
            return (
              <g key={name}>
                <Tooltip 
                  title={renderMapTooltip(name)} 
                  arrow 
                  TransitionComponent={Zoom}
                  enterTouchDelay={0}
                  componentsProps={{
                    tooltip: {
                      sx: {
                        bgcolor: '#0f172a',
                        color: 'white',
                        boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                        borderRadius: 6,
                        border: '1px solid rgba(255,255,255,0.1)',
                        p: 0,
                        '& .MuiTooltip-arrow': { color: '#0f172a' }
                      }
                    }
                  }}
                >
                  <g style={{ cursor: 'pointer' }} className="district-marker">
                    <circle
                      cx={data.x}
                      cy={data.y}
                      r="6"
                      fill={markerColor}
                      stroke="white"
                      strokeWidth="4"
                      style={{ 
                        filter: `drop-shadow(0 0 12px ${markerColor}80)`,
                        transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)'
                      }}
                    />
                    <circle
                      cx={data.x}
                      cy={data.y}
                      r="20"
                      fill="none"
                      stroke={markerColor}
                      strokeWidth="2"
                      opacity="0"
                      className="pulse-ring"
                    >
                      <animate
                        attributeName="r"
                        from="12"
                        to="28"
                        dur="2.5s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        from="0.8"
                        to="0"
                        dur="2.5s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  </g>
                </Tooltip>
                {showCoordinates && (
                  <text x={data.x} y={data.y - 20} fontSize="10" fontWeight="700" fill="#000" textAnchor="middle">
                    {name}: ({data.x}, {data.y})
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        
        <style>{`
          .district-marker:hover circle:first-child {
            r: 16;
            filter: drop-shadow(0 0 20px currentColor) !important;
          }
        `}</style>
      </Box>
    );
  };

  const StatusSelector = () => (
    <ToggleButtonGroup
      value={activeMetric}
      exclusive
      onChange={(_, val) => val && setActiveMetric(val)}
      size="small"
      sx={{ bgcolor: '#f1f5f9', p: 0.5, borderRadius: 4 }}
    >
      <ToggleButton value="RESOLVED" sx={{ px: 4, border: 'none !important', borderRadius: '12px !important', fontWeight: 900, fontSize: '0.7rem', '&.Mui-selected': { bgcolor: '#10b981', color: 'white' } }}>RESOLVED</ToggleButton>
      <ToggleButton value="PENDING" sx={{ px: 4, border: 'none !important', borderRadius: '12px !important', fontWeight: 900, fontSize: '0.7rem', '&.Mui-selected': { bgcolor: '#f59e0b', color: 'white' } }}>PENDING</ToggleButton>
      <ToggleButton value="ESCALATED" sx={{ px: 4, border: 'none !important', borderRadius: '12px !important', fontWeight: 900, fontSize: '0.7rem', '&.Mui-selected': { bgcolor: '#ef4444', color: 'white' } }}>ESCALATED</ToggleButton>
    </ToggleButtonGroup>
  );

  const renderLiveInsights = () => (
    <Box>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="bg-[#f97316] rounded-[3.5rem] p-10 text-white shadow-2xl relative overflow-hidden h-full group">
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-12">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md"><i className="fa-solid fa-users-viewfinder text-2xl"></i></div>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-90">State-wide Engagement</p>
            </div>
            <p className="text-[64px] font-black tracking-tighter mb-4 leading-none">4,82,901</p>
            <h3 className="text-2xl font-black mb-2">Total Grievances Filed</h3>
          </div>
          <i className="fa-solid fa-building-flag absolute -bottom-10 -right-10 text-[15rem] text-black/5 rotate-12"></i>
        </div>
        <div className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-2xl relative overflow-hidden h-full">
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-12">
              <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-[#10b981] shadow-inner"><i className="fa-solid fa-square-poll-vertical text-2xl"></i></div>
              <p className="text-[10px] font-black text-[#10b981] uppercase tracking-[0.4em]">Resolution Mastery</p>
            </div>
            <p className="text-[64px] font-black tracking-tighter text-[#10b981] mb-4 leading-none">4,43,122</p>
            <h3 className="text-2xl font-black text-slate-900 mb-6">Successfully Resolved</h3>
            <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-[#10b981] w-[91.7%] rounded-full"></div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-2xl relative overflow-hidden h-full">
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-12">
              <div className="w-14 h-14 bg-rose-50 rounded-2xl flex items-center justify-center text-[#ef4444] shadow-inner"><i className="fa-solid fa-rotate-left text-2xl"></i></div>
              <p className="text-[10px] font-black text-[#ef4444] uppercase tracking-[0.4em]">Operational Quality</p>
            </div>
            <p className="text-[64px] font-black tracking-tighter text-[#ef4444] mb-4 leading-none">12.8%</p>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Systemic Repeat Rate</h3>
          </div>
        </div>
      </div>

      <Paper variant="outlined" sx={{ p: 6, borderRadius: 10, bgcolor: 'white', mb: 6 }}>
        <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <Box>
             <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: -1 }}>State GIS Operational Hub</Typography>
             <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
               Real-time heatmap for <span style={{ color: activeMetric === 'RESOLVED' ? '#10b981' : activeMetric === 'PENDING' ? '#f59e0b' : '#ef4444', fontWeight: 900 }}>{activeMetric}</span> cases
             </Typography>
           </Box>
           <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
             <Button 
               size="small" 
               variant={showCoordinates ? "contained" : "outlined"}
               onClick={() => setShowCoordinates(!showCoordinates)}
               sx={{ fontSize: '0.7rem', fontWeight: 800 }}
             >
               {showCoordinates ? 'Hide' : 'Show'} Coordinates
             </Button>
             <StatusSelector />
           </Box>
        </Box>
        <Box sx={{ height: 900, borderRadius: 8, overflow: 'hidden', border: '1px solid #f1f5f9', bgcolor: 'white' }}>
          <InteractiveMap />
        </Box>
      </Paper>
    </Box>
  );

  return (
    <Box sx={{ py: 2 }}>
      <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Box>
          <Typography variant="h3" sx={{ fontWeight: 900, letterSpacing: -1.5 }}>IGSMS Portal</Typography>
          <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 500 }}>Integrated Oversight Terminal • Gujarat State</Typography>
        </Box>
        <Stack direction="row" spacing={2}>
           <Button variant="outlined" sx={{ px: 4, py: 1.5, borderRadius: 4, fontWeight: 900 }}>Export Audit</Button>
           <Button variant="contained" sx={{ px: 4, py: 1.5, borderRadius: 4, fontWeight: 900, bgcolor: '#f97316' }}>Chief Briefing</Button>
        </Stack>
      </Box>

      {activeTab === 'dashboard' && renderLiveInsights()}
      {activeTab === 'ranking' && (
        <Paper variant="outlined" sx={{ p: 6, borderRadius: 10, bgcolor: 'white' }}>
          <Box sx={{ mb: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <Box>
               <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: -1 }}>District Meter</Typography>
               <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>Region-wise investigative performance tracking</Typography>
             </Box>
             <StatusSelector />
          </Box>
          <Box sx={{ height: 650, borderRadius: 8, overflow: 'hidden' }}>
            <InteractiveMap />
          </Box>
        </Paper>
      )}
    </Box>
  );
};

export default AnalyticsOverview;
