import React from 'react';
import { FileText, Download, FileSpreadsheet, FileCode, CheckCircle2 } from 'lucide-react';

interface ReportsViewProps {
  onOpenReportModal: (type: string) => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ onOpenReportModal }) => {
  const reportTemplates = [
    {
      title: 'Daily Mall Operations Summary',
      description: 'Comprehensive report on total footfall, active WiFi users, gateway load, and tenant sales.',
      category: 'Operations',
      icon: FileText,
      color: 'blue'
    },
    {
      title: 'Tenant Revenue & POS Statement',
      description: 'Detailed revenue statement per store tenant with conversion rate and digital order receipts.',
      category: 'Financial',
      icon: FileSpreadsheet,
      color: 'emerald'
    },
    {
      title: 'WiFi Gateway & Bandwidth Log',
      description: 'Technical access log detailing MAC connections, average dwell times, AP uptime, and data consumption.',
      category: 'IT & Infrastructure',
      icon: FileCode,
      color: 'purple'
    },
    {
      title: 'Marketing Campaign & Coupon ROI',
      description: 'Performance breakdown of active campaigns, coupon redemptions, and marketing conversion rates.',
      category: 'Marketing',
      icon: FileText,
      color: 'amber'
    }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Executive Reports & Export Center
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Download formatted CSV management files for Mall Management stakeholders.
          </p>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportTemplates.map((rep, idx) => {
          const Icon = rep.icon;

          return (
            <div
              key={idx}
              className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4 hover:border-blue-300 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full uppercase">
                    {rep.category}
                  </span>
                  <Icon className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{rep.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{rep.description}</p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400 font-medium">Format: Standard CSV (.csv)</span>
                <button
                  onClick={() => onOpenReportModal(rep.title)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-2 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export Report
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
