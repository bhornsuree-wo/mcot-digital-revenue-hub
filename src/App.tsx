import React, { useState, useMemo, useEffect } from 'react';
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import {
  LayoutDashboard, PlusCircle, Search,
  Edit2, Trash2, Save, X, CheckCircle2, AlertTriangle,
  TrendingUp, DollarSign, Layers, Building2,
  FileSpreadsheet, FileText, Presentation, Clock,
  Upload, Image as ImageIcon, Lock, Unlock
} from 'lucide-react';

// =============================================================================
// 1. PLATFORM CONFIGURATIONS, BRAND COLORS & INLINE SVG LOGOS
// =============================================================================
interface PlatformConfig {
  id: string;
  name: string;
  color: string;
  bg: string;
  border: string;
  short: string;
}

interface RevenueRecord {
  id: string;
  year: string;
  month: string;
  unitGroup: string;
  channel: string;
  platform: string;
  revenueType: string;
  usd: number;
  fx: number;
  thbExclVat: number;
  thbInclVat: number;
  status: string;
  note: string;
}

interface FormDataState {
  year: string;
  month: string;
  unitGroup: string;
  channel: string;
  platform: string;
  revenueType: string;
  usd: string;
  fx: string;
  status: string;
  note: string;
}

interface ImportPreviewState {
  type: 'csv' | 'image' | 'excel';
  name: string;
  count?: number;
  rows?: RevenueRecord[];
  url?: string;
  note?: string;
}

const PLATFORMS: PlatformConfig[] = [
  { id: 'Facebook', name: 'Facebook', color: '#1877F2', bg: '#E7F3FF', border: '#90C2FA', short: 'FB' },
  { id: 'YouTube', name: 'YouTube', color: '#FF0000', bg: '#FFE5E5', border: '#FFA3A3', short: 'YT' },
  { id: 'TikTok', name: 'TikTok', color: '#000000', bg: '#F0F0F0', border: '#C0C0C0', short: 'TT' },
  { id: 'LINE TODAY', name: 'LINE TODAY', color: '#06C755', bg: '#E6F9EE', border: '#8CE2B0', short: 'LN' },
  { id: 'Dailymotion', name: 'Dailymotion', color: '#0066DC', bg: '#E5F0FC', border: '#99C2F2', short: 'DM' },
  { id: 'Shopee', name: 'Shopee', color: '#EE4D2D', bg: '#FDECE8', border: '#F6B2A4', short: 'SP' },
  { id: 'mcot.net', name: 'Website mcot.net', color: '#003399', bg: '#E6EBF5', border: '#99AED6', short: 'WEB' },
  { id: 'MCOT Connect', name: 'App MCOT Connect', color: '#7B2CBF', bg: '#F3EAF9', border: '#C79FE6', short: 'APP' },
  { id: 'Mellow POP', name: 'Mellow POP (App/Web)', color: '#E1306C', bg: '#FCE8EF', border: '#F2A3BE', short: 'MP' },
  { id: 'Direct Sales', name: 'Direct Sales', color: '#F59E0B', bg: '#FEF5E6', border: '#FAD694', short: 'DS' },
];

const PLATFORM_MAP: Record<string, PlatformConfig> = Object.fromEntries(PLATFORMS.map(p => [p.id, p]));

const PlatformLogo = ({ platformId, size = 28 }: { platformId: string; size?: number }) => {
  const cfg = PLATFORM_MAP[platformId] || { color: '#003399', short: 'MC' };
  switch (platformId) {
    case 'Facebook':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="12" fill="#1877F2" />
          <path d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V6.65c0-1.05.29-1.73 1.76-1.73Z" fill="white" transform="translate(-0.5, 0) scale(0.95)" />
        </svg>
      );
    case 'YouTube':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="6" fill="#FF0000" />
          <path d="M10 15.5V8.5L16 12L10 15.5Z" fill="white" />
        </svg>
      );
    case 'TikTok':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="6" fill="#000000" />
          <path d="M16.5 8.5c-1.2 0-2.2-.8-2.5-1.9V6h-2v9.5c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2c.2 0 .4 0 .6.1v-2.1c-.2 0-.4-.1-.6-.1-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4v-5c.7.5 1.6.9 2.5.9V8.5z" fill="#25F4EE" transform="translate(-0.4,-0.4)" />
          <path d="M16.5 8.5c-1.2 0-2.2-.8-2.5-1.9V6h-2v9.5c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2c.2 0 .4 0 .6.1v-2.1c-.2 0-.4-.1-.6-.1-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4v-5c.7.5 1.6.9 2.5.9V8.5z" fill="#FE2C55" transform="translate(0.4,0.4)" />
          <path d="M16.5 8.5c-1.2 0-2.2-.8-2.5-1.9V6h-2v9.5c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2c.2 0 .4 0 .6.1v-2.1c-.2 0-.4-.1-.6-.1-2.2 0-4 1.8-4 4s1.8 4 4 4 4-1.8 4-4v-5c.7.5 1.6.9 2.5.9V8.5z" fill="white" />
        </svg>
      );
    case 'LINE TODAY':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="6" fill="#06C755" />
          <path d="M12 6c-3.86 0-7 2.46-7 5.5 0 2.71 2.5 4.98 5.87 5.42.23.05.54.15.62.35.07.18.05.46.02.64l-.1.6c-.03.18-.14.7.61.38.75-.32 4.06-2.39 5.54-4.09C18.51 13.73 19 12.67 19 11.5 19 8.46 15.86 6 12 6Z" fill="white" />
        </svg>
      );
    case 'Shopee':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="6" fill="#EE4D2D" />
          <path d="M8 9h8l-.8 9H8.8L8 9Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M9.5 9V7.5a2.5 2.5 0 0 1 5 0V9" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
          <text x="12" y="15.5" textAnchor="middle" fill="white" fontSize="6.5" fontWeight="bold">S</text>
        </svg>
      );
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <rect width="24" height="24" rx="6" fill={cfg.color} />
          <text x="12" y="15.5" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold" fontFamily="sans-serif">{cfg.short}</text>
        </svg>
      );
  }
};

// =============================================================================
// 2. UNITS, MONTHS, YEARS & REVENUE TYPES
// =============================================================================
const UNIT_GROUPS = [
  'หน่วยงาน_ข่าว',
  'หน่วยงาน_ทีวีและบันเทิง',
  'หน่วยงาน_วิทยุและดิจิทัล',
  'หน่วยงาน_สถานีภูมิภาค',
];

const INITIAL_CHANNELS_BY_GROUP: Record<string, string[]> = {
  'หน่วยงาน_ข่าว': ['สำนักข่าวไทย', 'สำนักข่าวไทย Live', 'ศูนย์ข่าวภาคอีสาน', 'ชัวร์ก่อนแชร์', 'Backbone MCOT'],
  'หน่วยงาน_ทีวีและบันเทิง': ['9MCOT', 'NineEntertain', 'ตกมันส์บันเทิง', 'Yriety', 'MCOT Family Live ซ้อพาเพลิน'],
  'หน่วยงาน_วิทยุและดิจิทัล': ['MCOT News FM 100.5', 'LTMFM95', 'FM99 ActiveRadio', 'FM96.5 Thinkingradio', 'MET107', 'Mellow POP'],
  'หน่วยงาน_สถานีภูมิภาค': [
    'อสมท ลำปาง', 'อสมท ภูเก็ต', 'อสมท เชียงใหม่', 'อสมท สงขลา',
    'อสมท อุดรฯ', 'อสมท บุรีรัมย์', 'อสมท ชุมพร', 'อสมท กระบี่',
    'อสมท พัทลุง', 'อสมท นครศรีธรรมราช', 'อสมท ตาก', 'อสมท ปัตตานี', 'อสมท ตราด'
  ],
};

const REVENUE_TYPES = [
  'Ad Revenue (Reels/Photo/Video)',
  'Subscriptions / Membership',
  'Star / Gift',
  'Live Commerce / Affiliate',
  'Direct Sales (Sponsored)',
  'Banner / Programmatic',
];

const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const YEARS = ['2569', '2570', '2571'];
const ADMIN_PASSWORD = 'Boom999999';

// =============================================================================
// 3. INITIAL REAL DATA FROM MCOT 2569 REPORTS
// =============================================================================
const INITIAL_RECORDS: RevenueRecord[] = [
  // Actual Transferred Monthly Totals (FB & YT Jan-Oct 2569)
  { id: 'r1', year: '2569', month: 'ม.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 14283.05, fx: 30.97, thbExclVat: 413600.19, thbInclVat: 442552.20, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Meta เดือน ก.พ. 69' },
  { id: 'r2', year: '2569', month: 'ม.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 13753.43, fx: 30.92, thbExclVat: 397435.57, thbInclVat: 425256.06, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google เดือน ก.พ. 69' },
  { id: 'r3', year: '2569', month: 'ก.พ.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 18161.05, fx: 32.38, thbExclVat: 550935.60, thbInclVat: 589501.09, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Meta' },
  { id: 'r4', year: '2569', month: 'ก.พ.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 15323.33, fx: 32.90, thbExclVat: 471156.60, thbInclVat: 504137.56, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google' },
  { id: 'r5', year: '2569', month: 'มี.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 16687.02, fx: 32.36, thbExclVat: 505255.04, thbInclVat: 540622.89, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Meta' },
  { id: 'r6', year: '2569', month: 'มี.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 14547.04, fx: 32.02, thbExclVat: 435323.57, thbInclVat: 465796.00, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google' },
  { id: 'r7', year: '2569', month: 'เม.ย.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 14401.02, fx: 32.56, thbExclVat: 438092.15, thbInclVat: 468758.61, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Meta' },
  { id: 'r8', year: '2569', month: 'เม.ย.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 11283.27, fx: 32.57, thbExclVat: 343557.62, thbInclVat: 367606.66, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google' },
  { id: 'r9', year: '2569', month: 'พ.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 14497.99, fx: 33.30, thbExclVat: 451329.46, thbInclVat: 483922.52, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Meta' },
  { id: 'r10', year: '2569', month: 'พ.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 10105.33, fx: 32.81, thbExclVat: 309865.31, thbInclVat: 331555.88, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google' },
  { id: 'r11', year: '2569', month: 'มิ.ย.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 19872.01, fx: 33.68, thbExclVat: 625333.47, thbInclVat: 669106.81, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Meta' },
  { id: 'r12', year: '2569', month: 'มิ.ย.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 12519.95, fx: 33.70, thbExclVat: 394319.91, thbInclVat: 421922.31, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google' },
  { id: 'r13', year: '2569', month: 'ก.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 23374.83, fx: 32.58, thbExclVat: 711675.40, thbInclVat: 761492.68, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Meta' },
  { id: 'r14', year: '2569', month: 'ก.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 9711.60, fx: 32.53, thbExclVat: 295250.79, thbInclVat: 315918.35, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google' },
  { id: 'r15', year: '2569', month: 'ส.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 25550.12, fx: 33.41, thbExclVat: 799646.20, thbInclVat: 855621.44, status: 'โอนเงินแล้ว', note: 'ยอดสูงสุดของปี 2569' },
  { id: 'r16', year: '2569', month: 'ส.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 9868.12, fx: 33.15, thbExclVat: 305727.27, thbInclVat: 327128.18, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google' },
  { id: 'r17', year: '2569', month: 'ก.ย.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 18674.60, fx: 33.69, thbExclVat: 588169.62, thbInclVat: 629341.49, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Meta' },
  { id: 'r18', year: '2569', month: 'ก.ย.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 9414.22, fx: 33.49, thbExclVat: 294655.56, thbInclVat: 315282.23, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google' },
  { id: 'r19', year: '2569', month: 'ต.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'NineEntertain (สัดส่วนหลัก)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 14351.10, fx: 33.89, thbExclVat: 486358.78, thbInclVat: 520403.89, status: 'โอนเงินแล้ว', note: 'Photo 9,125 + Reels 4,767 USD' },
  { id: 'r20', year: '2569', month: 'ต.ค.', unitGroup: 'หน่วยงาน_ข่าว', channel: 'สำนักข่าวไทย', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 3519.26, fx: 33.89, thbExclVat: 119267.72, thbInclVat: 127616.46, status: 'โอนเงินแล้ว', note: 'Reels 1,869 + Photo 1,649 USD' },
  { id: 'r21', year: '2569', month: 'ต.ค.', unitGroup: 'หน่วยงาน_วิทยุและดิจิทัล', channel: 'MCOT News FM 100.5', platform: 'Facebook', revenueType: 'Subscriptions / Membership', usd: 156.66, fx: 33.89, thbExclVat: 5309.21, thbInclVat: 5680.85, status: 'โอนเงินแล้ว', note: 'Subscriptions 61.95 USD' },
  { id: 'r22', year: '2569', month: 'ต.ค.', unitGroup: 'หน่วยงาน_สถานีภูมิภาค', channel: 'อสมท ลำปาง', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 150.91, fx: 33.89, thbExclVat: 5114.34, thbInclVat: 5472.34, status: 'โอนเงินแล้ว', note: 'ยอดอันดับ 1 สถานีภูมิภาค' },
  { id: 'r23', year: '2569', month: 'ต.ค.', unitGroup: 'หน่วยงาน_สถานีภูมิภาค', channel: 'อสมท ภูเก็ต', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 104.38, fx: 33.89, thbExclVat: 3537.44, thbInclVat: 3785.06, status: 'โอนเงินแล้ว', note: 'ยอดอันดับ 2 สถานีภูมิภาค' },
  { id: 'r24', year: '2569', month: 'ต.ค.', unitGroup: 'หน่วยงาน_สถานีภูมิภาค', channel: 'อสมท เชียงใหม่', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 75.98, fx: 33.89, thbExclVat: 2574.96, thbInclVat: 2755.21, status: 'โอนเงินแล้ว', note: '' },
  { id: 'r25', year: '2569', month: 'ต.ค.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (โอนจริง)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 8882.82, fx: 33.88, thbExclVat: 281261.64, thbInclVat: 300949.95, status: 'โอนเงินแล้ว', note: 'ยอดโอนจริงจาก Google' },
  // Nov 2569 Estimates
  { id: 'r26', year: '2569', month: 'พ.ย.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (ประมาณการ)', platform: 'Facebook', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 19940.71, fx: 34.00, thbExclVat: 677984.14, thbInclVat: 725443.03, status: 'รอโอนเงิน', note: 'รอ Meta โอนเดือน ธ.ค. 69' },
  { id: 'r27', year: '2569', month: 'พ.ย.', unitGroup: 'หน่วยงาน_ทีวีและบันเทิง', channel: 'รวมทุกช่องทาง (ประมาณการ)', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 10551.72, fx: 34.00, thbExclVat: 358758.48, thbInclVat: 383871.57, status: 'รอโอนเงิน', note: 'รอ Google โอนเดือน ธ.ค. 69' },
  { id: 'r28', year: '2569', month: 'พ.ย.', unitGroup: 'หน่วยงาน_สถานีภูมิภาค', channel: 'อสมท บุรีรัมย์', platform: 'YouTube', revenueType: 'Ad Revenue (Reels/Photo/Video)', usd: 37.24, fx: 34.00, thbExclVat: 1266.16, thbInclVat: 1354.79, status: 'รอโอนเงิน', note: 'ยอดสะสมทั้งปี 2569' },
];

const STORAGE_KEYS = {
  RECORDS: 'mcot_revenue_records_v1',
  CHANNELS: 'mcot_channels_by_group_v1',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'entry' | 'data'>('dashboard');
  const [records, setRecords] = useState<RevenueRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.RECORDS);
      return saved ? JSON.parse(saved) : INITIAL_RECORDS;
    } catch {
      return INITIAL_RECORDS;
    }
  });
  const [channelsByGroup, setChannelsByGroup] = useState<Record<string, string[]>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CHANNELS);
      return saved ? JSON.parse(saved) : INITIAL_CHANNELS_BY_GROUP;
    } catch {
      return INITIAL_CHANNELS_BY_GROUP;
    }
  });
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelGroup, setNewChannelGroup] = useState('หน่วยงาน_ข่าว');
  const [selectedYear, setSelectedYear] = useState('2569');
  const [selectedMonth, setSelectedMonth] = useState('ทั้งหมด');
  const [selectedUnit, setSelectedUnit] = useState('ทั้งหมด');
  const [selectedPlatform, setSelectedPlatform] = useState('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
    } catch {
      // ignore storage quota errors
    }
  }, [records]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHANNELS, JSON.stringify(channelsByGroup));
    } catch {
      // ignore storage quota errors
    }
  }, [channelsByGroup]);

  // Form state for add / edit
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormDataState>({
    year: '2569',
    month: 'พ.ย.',
    unitGroup: 'หน่วยงาน_ข่าว',
    channel: 'สำนักข่าวไทย',
    platform: 'Facebook',
    revenueType: 'Ad Revenue (Reels/Photo/Video)',
    usd: '',
    fx: '34.00',
    status: 'รอโอนเงิน',
    note: '',
  });

  // Delete confirm modal
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Admin Mode State
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminError, setAdminError] = useState('');

  // File Import state (CSV / Excel / Image)
  const [importPreview, setImportPreview] = useState<ImportPreviewState | null>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Real-time Thai Date & Time
  const [currentTime, setCurrentTime] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDateTime = useMemo(() => {
    const dateStr = currentTime.toLocaleDateString('th-TH', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const timeStr = currentTime.toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    return `${dateStr} | เวลา ${timeStr} น.`;
  }, [currentTime]);

  const showToast = (msg: string, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasswordInput === ADMIN_PASSWORD) {
      setIsAdmin(true);
      setShowAdminModal(false);
      setAdminPasswordInput('');
      setAdminError('');
      showToast('เข้าสู่ระบบผู้ดูแล (Admin Mode) เรียบร้อยแล้ว');
    } else {
      setAdminError('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    if (activeTab === 'entry') setActiveTab('dashboard');
    setEditingId(null);
    showToast('ออกจากโหมดผู้ดูแลแล้ว (โหมดดูอย่างเดียว)', 'info');
  };

  // Filtered records based on search & dropdowns
  const filteredRecords = useMemo(() => {
    return records.filter(r => {
      if (selectedYear !== 'ทั้งหมด' && r.year !== selectedYear) return false;
      if (selectedMonth !== 'ทั้งหมด' && r.month !== selectedMonth) return false;
      if (selectedUnit !== 'ทั้งหมด' && r.unitGroup !== selectedUnit) return false;
      if (selectedPlatform !== 'ทั้งหมด' && r.platform !== selectedPlatform) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${r.channel} ${r.unitGroup} ${r.platform} ${r.revenueType} ${r.note || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, selectedYear, selectedMonth, selectedUnit, selectedPlatform, searchQuery]);

  // Aggregate KPI totals
  const totals = useMemo(() => {
    return filteredRecords.reduce(
      (acc, r) => ({
        usd: acc.usd + (Number(r.usd) || 0),
        thbExcl: acc.thbExcl + (Number(r.thbExclVat) || 0),
        thbIncl: acc.thbIncl + (Number(r.thbInclVat) || 0),
      }),
      { usd: 0, thbExcl: 0, thbIncl: 0 }
    );
  }, [filteredRecords]);

  // Aggregate by Platform
  const byPlatform = useMemo(() => {
    return PLATFORMS.map(p => {
      const items = filteredRecords.filter(r => r.platform === p.id);
      return {
        ...p,
        count: items.length,
        usd: items.reduce((s, r) => s + (Number(r.usd) || 0), 0),
        thb: items.reduce((s, r) => s + (Number(r.thbExclVat) || 0), 0),
      };
    });
  }, [filteredRecords]);

  // Aggregate by Month (for stacked bar chart)
  const byMonth = useMemo(() => {
    return MONTHS.map(m => {
      const items = filteredRecords.filter(r => r.month === m);
      const fb = items.filter(r => r.platform === 'Facebook').reduce((s, r) => s + (Number(r.thbExclVat) || 0), 0);
      const yt = items.filter(r => r.platform === 'YouTube').reduce((s, r) => s + (Number(r.thbExclVat) || 0), 0);
      const other = items.filter(r => r.platform !== 'Facebook' && r.platform !== 'YouTube').reduce((s, r) => s + (Number(r.thbExclVat) || 0), 0);
      return { name: m, Facebook: fb, YouTube: yt, อื่นๆ: other };
    });
  }, [filteredRecords]);

  // Aggregate by Unit Group (for pie chart)
  const byUnit = useMemo(() => {
    return UNIT_GROUPS.map(u => {
      const items = filteredRecords.filter(r => r.unitGroup === u);
      return {
        full: u,
        name: u.replace('หน่วยงาน_', ''),
        value: items.reduce((s, r) => s + (Number(r.thbExclVat) || 0), 0),
      };
    }).filter(u => u.value > 0);
  }, [filteredRecords]);

  // Save new or edited record
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const usdVal = parseFloat(formData.usd) || 0;
    const fxVal = parseFloat(formData.fx) || 0;
    const thbExclVat = parseFloat((usdVal * fxVal).toFixed(2));
    const thbInclVat = parseFloat((thbExclVat * 1.07).toFixed(2));

    if (editingId) {
      setRecords(prev =>
        prev.map(r =>
          r.id === editingId
            ? { ...r, ...formData, usd: usdVal, fx: fxVal, thbExclVat, thbInclVat }
            : r
        )
      );
      setEditingId(null);
      showToast('อัปเดตข้อมูลรายได้เรียบร้อยแล้ว');
    } else {
      const newRec: RevenueRecord = {
        id: `rec_${Date.now()}`,
        ...formData,
        usd: usdVal,
        fx: fxVal,
        thbExclVat,
        thbInclVat,
      };
      setRecords(prev => [newRec, ...prev]);
      showToast('เพิ่มข้อมูลรายได้ใหม่เรียบร้อยแล้ว');
    }
    setFormData(prev => ({ ...prev, usd: '', note: '' }));
  };

  const startEdit = (rec: RevenueRecord) => {
    setEditingId(rec.id);
    setFormData({
      year: rec.year,
      month: rec.month,
      unitGroup: rec.unitGroup,
      channel: rec.channel,
      platform: rec.platform,
      revenueType: rec.revenueType,
      usd: String(rec.usd),
      fx: String(rec.fx),
      status: rec.status,
      note: rec.note || '',
    });
    setActiveTab('entry');
  };

  const confirmDelete = () => {
    if (deleteTargetId) {
      setRecords(prev => prev.filter(r => r.id !== deleteTargetId));
      setDeleteTargetId(null);
      showToast('ลบรายการข้อมูลเรียบร้อยแล้ว', 'info');
    }
  };

  // Add / Delete sub-unit (channel) handlers
  const handleAddChannel = () => {
    const trimmed = newChannelName.trim();
    if (!trimmed) {
      showToast('กรุณากรอกชื่อหน่วยงาน/ช่องทางใหม่', 'info');
      return;
    }
    const existing = channelsByGroup[newChannelGroup] || [];
    if (existing.includes(trimmed)) {
      showToast('มีชื่อหน่วยงานนี้อยู่ในกลุ่มนี้แล้ว', 'info');
      return;
    }
    setChannelsByGroup(prev => ({
      ...prev,
      [newChannelGroup]: [...(prev[newChannelGroup] || []), trimmed],
    }));
    setFormData(prev => ({ ...prev, unitGroup: newChannelGroup, channel: trimmed }));
    setNewChannelName('');
    showToast(`เพิ่มหน่วยงาน "${trimmed}" เรียบร้อยแล้ว`);
  };

  const handleRemoveChannel = (group: string, channelName: string) => {
    const list = channelsByGroup[group] || [];
    if (list.length <= 1) {
      showToast('ต้องมีอย่างน้อย 1 หน่วยงานในกลุ่มนี้', 'info');
      return;
    }
    const updatedList = list.filter(c => c !== channelName);
    setChannelsByGroup(prev => ({
      ...prev,
      [group]: updatedList,
    }));
    if (formData.unitGroup === group && formData.channel === channelName) {
      setFormData(prev => ({ ...prev, channel: updatedList[0] || '' }));
    }
    showToast(`ลบหน่วยงาน "${channelName}" เรียบร้อยแล้ว`, 'info');
  };

  // Handle CSV / Excel / Image File Import
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    setIsImporting(true);

    if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
      const reader = new FileReader();
      reader.onload = () => {
        setImportPreview({
          type: 'image',
          name: file.name,
          url: String(reader.result || ''),
          note: 'อัปโหลดรูปภาพเรียบร้อยแล้ว สามารถดูตัวอย่างด้านล่างเพื่อกรอกหรือตรวจสอบยอดในฟอร์มได้ทันที',
        });
        setIsImporting(false);
        showToast('โหลดรูปภาพตัวอย่างเรียบร้อยแล้ว', 'info');
      };
      reader.readAsDataURL(file);
    } else if (ext === 'csv') {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = String(reader.result || '').replace(/^\uFEFF/, '');
          const lines = text.split(/\r?\n/).filter(l => l.trim() !== '');
          if (lines.length < 2) {
            showToast('ไฟล์ CSV ไม่มีข้อมูลรายการ', 'info');
            setIsImporting(false);
            return;
          }
          const parsed: RevenueRecord[] = lines.slice(1).map((line, idx) => {
            const cols = line.split(',').map(c => c.replace(/^"|"$/g, '').trim());
            const usdVal = parseFloat(cols[6]) || 0;
            const fxVal = parseFloat(cols[7]) || 34.0;
            const thbExcl = parseFloat(cols[8]) || parseFloat((usdVal * fxVal).toFixed(2));
            const thbIncl = parseFloat(cols[9]) || parseFloat((thbExcl * 1.07).toFixed(2));
            return {
              id: `imp_${Date.now()}_${idx}`,
              year: cols[0] || formData.year,
              month: cols[1] || formData.month,
              unitGroup: cols[2] || formData.unitGroup,
              channel: cols[3] || formData.channel,
              platform: cols[4] || formData.platform,
              revenueType: cols[5] || formData.revenueType,
              usd: usdVal,
              fx: fxVal,
              thbExclVat: thbExcl,
              thbInclVat: thbIncl,
              status: cols[10] || 'รอโอนเงิน',
              note: cols[11] || `นำเข้าจาก ${file.name}`,
            };
          }).filter(r => r.usd > 0 || r.thbExclVat > 0);

          setImportPreview({
            type: 'csv',
            name: file.name,
            count: parsed.length,
            rows: parsed,
          });
        } catch {
          showToast('ไม่สามารถอ่านไฟล์ CSV ได้ กรุณาตรวจสอบรูปแบบคอลัมน์', 'info');
        }
        setIsImporting(false);
      };
      reader.readAsText(file, 'utf-8');
    } else if (['xlsx', 'xls'].includes(ext)) {
      setImportPreview({
        type: 'excel',
        name: file.name,
        note: 'รองรับไฟล์ Excel (.xlsx/.xls) — แนะนำให้บันทึกเป็น CSV (UTF-8) เพื่อนำเข้าหลายรายการอัตโนมัติ หรือกรอกยอดจากไฟล์ในฟอร์มด้านล่างได้ทันที',
      });
      setIsImporting(false);
      showToast('รับไฟล์ Excel เรียบร้อยแล้ว', 'info');
    } else {
      showToast('รองรับเฉพาะไฟล์ .csv, .xlsx, .xls, .png, .jpg, .webp', 'info');
      setIsImporting(false);
    }
    e.target.value = '';
  };

  const confirmImportCSV = () => {
    if (importPreview?.type === 'csv' && importPreview.rows?.length) {
      setRecords(prev => [...importPreview.rows!, ...prev]);
      showToast(`นำเข้าข้อมูลสำเร็จจำนวน ${importPreview.rows.length} รายการ`);
      setImportPreview(null);
    }
  };

  // Export CSV
  const exportCSV = () => {
    const headers = ['ปี', 'เดือน', 'กลุ่มหน่วยงาน', 'ช่องทาง', 'แพลตฟอร์ม', 'ประเภทรายได้', 'USD', 'อัตราแลกเปลี่ยน', 'ก่อน VAT (THB)', 'รวม VAT (THB)', 'สถานะ', 'หมายเหตุ'];
    const rows = filteredRecords.map(r => [
      r.year, r.month, r.unitGroup, r.channel, r.platform, r.revenueType,
      r.usd, r.fx, r.thbExclVat, r.thbInclVat, r.status, `"${(r.note || '').replace(/"/g, '""')}"`
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MCOT_Digital_Revenue_${selectedYear}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('ส่งออกไฟล์ CSV เรียบร้อยแล้ว');
  };

  // Export PDF (Print friendly executive view)
  const exportPDF = () => {
    showToast('กำลังเปิดหน้าต่างพิมพ์รายงานเพื่อบันทึกเป็น PDF...', 'info');
    setTimeout(() => window.print(), 300);
  };

  // Export PowerPoint (HTML-based PPTX / Slide summary download)
  const exportPPTX = () => {
    const summaryHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:p="urn:schemas-microsoft-com:office:powerpoint">
      <head><meta charset="utf-8"><title>MCOT Digital Revenue Report ${selectedYear}</title></head>
      <body style="font-family: 'Sarabun', sans-serif; padding: 40px; color: #0f172a;">
        <h1 style="color: #003399;">รายงานสรุปรายได้สินทรัพย์ดิจิทัล บมจ.อสมท ประจำปี ${selectedYear}</h1>
        <p><strong>ยอดรวมก่อน VAT:</strong> ${totals.thbExcl.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</p>
        <p><strong>ยอดรวมหลัง VAT 7%:</strong> ${totals.thbIncl.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท</p>
        <p><strong>ยอดรวม USD:</strong> $${totals.usd.toLocaleString('en-US', { minimumFractionDigits: 2 })}</p>
        <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse; width:100%; margin-top:20px;">
          <tr style="background:#003399; color:white;">
            <th>แพลตฟอร์ม</th><th>รายได้ (USD)</th><th>รายได้ก่อน VAT (THB)</th>
          </tr>
          ${byPlatform.filter(p => p.thb > 0).map(p => `
            <tr><td>${p.name}</td><td align="right">${p.usd.toFixed(2)}</td><td align="right">${p.thb.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td></tr>
          `).join('')}
        </table>
        <p style="margin-top:30px; font-size:12px; color:#64748b;">ผู้พัฒนาระบบ: bhornsuree.wo@mcot.net (คุณบุ๋ม)</p>
      </body></html>
    `;
    const blob = new Blob([summaryHtml], { type: 'application/vnd.ms-powerpoint;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `MCOT_Executive_Report_${selectedYear}.ppt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('ส่งออกไฟล์ PowerPoint (.ppt) เรียบร้อยแล้ว');
  };

  const UNIT_COLORS = ['#003399', '#7B2CBF', '#00A8E8', '#F59E0B'];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium transition-all ${toast.type === 'info' ? 'bg-sky-600' : 'bg-emerald-600'}`}>
          <CheckCircle2 size={18} />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <AlertTriangle size={24} />
              <h3 className="font-bold text-lg">ยืนยันการลบข้อมูล</h3>
            </div>
            <p className="text-slate-600 text-sm mb-6">คุณต้องการลบรายการรายได้นี้ใช่หรือไม่? ข้อมูลที่ลบจะถูกนำออกจากแดชบอร์ดทันที</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setDeleteTargetId(null)} className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium cursor-pointer">ยกเลิก</button>
              <button onClick={confirmDelete} className="px-4 py-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 text-sm font-medium cursor-pointer">ลบข้อมูล</button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Password Login Modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-[#003399]">
                <Lock size={20} />
                <h3 className="font-bold text-lg">เข้าสู่ระบบผู้ดูแล (Admin)</h3>
              </div>
              <button onClick={() => { setShowAdminModal(false); setAdminError(''); setAdminPasswordInput(''); }} className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer">
                <X size={18} />
              </button>
            </div>
            <p className="text-slate-600 text-xs mb-4">กรุณากรอกรหัสผ่านผู้ดูแลเพื่อปลดล็อกการเพิ่ม แก้ไข ลบ และนำเข้าข้อมูล</p>
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <input
                  type="password"
                  placeholder="กรอกรหัสผ่านผู้ดูแล..."
                  value={adminPasswordInput}
                  onChange={(e) => { setAdminPasswordInput(e.target.value); setAdminError(''); }}
                  autoFocus
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {adminError && <p className="text-rose-600 text-xs mt-1.5 font-medium">{adminError}</p>}
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => { setShowAdminModal(false); setAdminError(''); setAdminPasswordInput(''); }} className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium cursor-pointer">
                  ยกเลิก
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#003399] hover:bg-[#002266] text-white text-sm font-bold shadow cursor-pointer">
                  เข้าสู่ระบบ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Top Header - MCOT CI Gradient */}
      <header className="bg-gradient-to-r from-[#00287A] via-[#0044CC] to-[#7B2CBF] text-white shadow-lg print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Inline MCOT Styled Emblem */}
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-md shrink-0">
              <svg width="36" height="36" viewBox="0 0 40 40" fill="none">
                <circle cx="20" cy="20" r="18" fill="#003399" />
                <text x="20" y="25" textAnchor="middle" fill="white" fontSize="11" fontWeight="900" fontFamily="sans-serif">MCOT</text>
              </svg>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">MCOT Digital Revenue Hub</h1>
              <p className="text-xs sm:text-sm text-sky-100">ระบบบันทึก Performance และแดชบอร์ดสินทรัพย์ดิจิทัล บมจ.อสมท (เริ่มปี 2569)</p>
              <div className="mt-1.5 inline-flex items-center gap-1.5 bg-white/15 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium text-amber-200 border border-white/20 backdrop-blur-xs">
                <Clock size={13} className="text-amber-300 animate-pulse" />
                <span>{formattedDateTime}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin ? (
              <button onClick={handleAdminLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition shadow cursor-pointer">
                <Unlock size={15} /> Admin (ออก)
              </button>
            ) : (
              <button onClick={() => setShowAdminModal(true)} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium transition backdrop-blur-xs border border-white/20 cursor-pointer">
                <Lock size={15} /> Admin
              </button>
            )}
            <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium transition backdrop-blur-xs border border-white/20 cursor-pointer">
              <FileSpreadsheet size={15} /> CSV
            </button>
            <button onClick={exportPDF} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium transition backdrop-blur-xs border border-white/20 cursor-pointer">
              <FileText size={15} /> PDF
            </button>
            <button onClick={exportPPTX} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-bold transition shadow cursor-pointer">
              <Presentation size={15} /> PowerPoint
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-1 overflow-x-auto">
          {[
            { id: 'dashboard' as const, label: 'แดชบอร์ดผู้บริหาร', icon: LayoutDashboard },
            ...(isAdmin ? [{ id: 'entry' as const, label: editingId ? 'แก้ไขข้อมูลรายได้' : 'บันทึกรายได้หน่วยงาน', icon: PlusCircle }] : []),
            { id: 'data' as const, label: `ตารางข้อมูลทั้งหมด (${filteredRecords.length})`, icon: Layers },
          ].map(tab => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-4 transition whitespace-nowrap cursor-pointer ${
                  active ? 'border-amber-400 text-white bg-white/10' : 'border-transparent text-sky-100 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Filter Bar */}
      <div className="bg-white border-b border-slate-200 shadow-xs sticky top-0 z-20 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาช่องทาง, หน่วยงาน, หมายเหตุ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="ทั้งหมด">ทุกปี (เริ่ม 2569)</option>
            {YEARS.map(y => <option key={y} value={y}>ปี {y}</option>)}
          </select>
          <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="ทั้งหมด">ทุกเดือน (ม.ค.–ธ.ค.)</option>
            {MONTHS.map(m => <option key={m} value={m}>เดือน {m}</option>)}
          </select>
          <select value={selectedUnit} onChange={(e) => setSelectedUnit(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="ทั้งหมด">ทุกกลุ่มหน่วยงาน</option>
            {UNIT_GROUPS.map(u => <option key={u} value={u}>{u}</option>)}
          </select>
          <select value={selectedPlatform} onChange={(e) => setSelectedPlatform(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white">
            <option value="ทั้งหมด">ทุกแพลตฟอร์ม</option>
            {PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">

        {/* ==================== TAB 1: DASHBOARD ==================== */}
        {activeTab === 'dashboard' && (
          <>
            {/* Top KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-[#003399] to-[#0052CC] text-white rounded-2xl p-5 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-sky-100 text-sm font-medium">รายได้รวมก่อน VAT (THB)</span>
                  <div className="p-2 bg-white/15 rounded-lg"><DollarSign size={20} /></div>
                </div>
                <div className="text-3xl font-extrabold mt-2">
                  ฿{totals.thbExcl.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-sky-200 mt-2">กรองข้อมูล: ปี {selectedYear} | {selectedMonth} | {selectedUnit}</p>
              </div>

              <div className="bg-gradient-to-br from-[#7B2CBF] to-[#9D4EDD] text-white rounded-2xl p-5 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-purple-100 text-sm font-medium">รายได้รวมหลัง VAT 7% (THB)</span>
                  <div className="p-2 bg-white/15 rounded-lg"><TrendingUp size={20} /></div>
                </div>
                <div className="text-3xl font-extrabold mt-2">
                  ฿{totals.thbIncl.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-purple-200 mt-2">จำนวนรายการทั้งหมด {filteredRecords.length} รายการ</p>
              </div>

              <div className="bg-gradient-to-br from-[#00A8E8] to-[#0077B6] text-white rounded-2xl p-5 shadow-md">
                <div className="flex items-center justify-between">
                  <span className="text-cyan-100 text-sm font-medium">รายได้รวมสกุลเงินต่างประเทศ (USD)</span>
                  <div className="p-2 bg-white/15 rounded-lg"><Building2 size={20} /></div>
                </div>
                <div className="text-3xl font-extrabold mt-2">
                  ${totals.usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-cyan-100 mt-2">คำนวณตามอัตราแลกเปลี่ยนจริงแต่ละเดือน</p>
              </div>
            </div>

            {/* Platform Color Cards with SVG Logos */}
            <div>
              <h2 className="text-lg font-bold text-[#003399] mb-3 flex items-center gap-2">
                <Layers size={20} /> สรุปรายได้แยกตามแพลตฟอร์ม
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {byPlatform.map(p => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPlatform(selectedPlatform === p.id ? 'ทั้งหมด' : p.id)}
                    style={{ backgroundColor: p.bg, borderColor: selectedPlatform === p.id ? p.color : p.border }}
                    className={`text-left rounded-xl p-4 border-2 transition hover:shadow-md flex flex-col justify-between cursor-pointer ${selectedPlatform === p.id ? 'ring-2 ring-offset-1' : ''}`}
                  >
                    <div className="flex items-center justify-between mb-3 w-full">
                      <PlatformLogo platformId={p.id} size={32} />
                      <span style={{ color: p.color }} className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80">
                        {p.count} รายการ
                      </span>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-700 truncate">{p.name}</div>
                      <div style={{ color: p.color }} className="text-lg font-extrabold mt-0.5">
                        ฿{p.thb.toLocaleString('th-TH', { maximumFractionDigits: 0 })}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        ${p.usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Monthly Stacked Bar */}
              <div className="lg:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 mb-4">แนวโน้มรายได้รายเดือน (ก่อน VAT, THB)</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={byMonth}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `${(Number(v) / 1000).toFixed(0)}k`} />
                      <Tooltip formatter={(val) => `฿${Number(val || 0).toLocaleString('th-TH')}`} />
                      <Legend />
                      <Bar dataKey="Facebook" stackId="a" fill="#1877F2" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="YouTube" stackId="a" fill="#FF0000" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="อื่นๆ" stackId="a" fill="#7B2CBF" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Unit Distribution Pie Chart */}
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex flex-col">
                <h3 className="font-bold text-slate-800 mb-4">สัดส่วนรายได้ตามกลุ่มหน่วยงาน</h3>
                <div className="h-56 flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={byUnit}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={3}
                      >
                        {byUnit.map((entry, idx) => (
                          <Cell key={entry.full} fill={UNIT_COLORS[idx % UNIT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => `฿${Number(val || 0).toLocaleString('th-TH')}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-3">
                  {byUnit.map((u, idx) => (
                    <div key={u.full} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: UNIT_COLORS[idx % UNIT_COLORS.length] }} />
                        <span className="text-slate-600">{u.name}</span>
                      </div>
                      <span className="font-bold text-slate-800">฿{u.value.toLocaleString('th-TH')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ==================== TAB 2: ENTRY FORM ==================== */}
        {activeTab === 'entry' && isAdmin && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-[#00287A] via-[#003399] to-[#7B2CBF] px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PlusCircle size={20} className="text-amber-300" />
                <h2 className="font-bold text-base sm:text-lg">
                  {editingId ? 'แก้ไขข้อมูลรายได้' : 'บันทึกรายได้หน่วยงานออนไลน์'}
                </h2>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setFormData(prev => ({ ...prev, usd: '', note: '' }));
                  }}
                  className="flex items-center gap-1 text-xs bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <X size={14} /> ยกเลิกการแก้ไข
                </button>
              )}
            </div>

            {/* Quick-Select Sub-Unit / Channel Breakdown + Manage Active Units */}
            <div className="px-6 pt-5 pb-4 bg-slate-50 border-b border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <Building2 size={14} className="text-[#003399]" /> เลือก / จัดการหน่วยงานย่อยที่ Active
                </h3>
                <span className="text-[11px] text-slate-500">
                  เลือกอยู่: <strong className="text-[#003399]">{formData.channel}</strong>
                </span>
              </div>

              {/* Add New Revenue-Generating Unit */}
              <div className="bg-white rounded-xl p-3 border border-slate-200 flex flex-col sm:flex-row gap-2">
                <select
                  value={newChannelGroup}
                  onChange={(e) => setNewChannelGroup(e.target.value)}
                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-slate-50"
                >
                  {UNIT_GROUPS.map(g => <option key={g} value={g}>{g.replace('หน่วยงาน_', '')}</option>)}
                </select>
                <input
                  type="text"
                  placeholder="ชื่อหน่วยงาน/ช่องทางใหม่ที่ต้องการเพิ่ม..."
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddChannel(); } }}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="button"
                  onClick={handleAddChannel}
                  className="flex items-center justify-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs shrink-0 cursor-pointer"
                >
                  <PlusCircle size={14} /> เพิ่มหน่วยงาน
                </button>
              </div>

              <div className="space-y-2.5">
                {UNIT_GROUPS.map(group => (
                  <div key={group} className="flex flex-col sm:flex-row sm:items-start gap-2">
                    <span className="text-[11px] font-bold text-slate-600 sm:w-44 shrink-0 pt-1">
                      {group.replace('หน่วยงาน_', '')}:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(channelsByGroup[group] || []).map(ch => {
                        const isSelected = formData.unitGroup === group && formData.channel === ch;
                        return (
                          <div
                            key={ch}
                            className={`inline-flex items-center gap-1 pl-2.5 pr-1 py-0.5 rounded-full text-xs font-medium transition border ${
                              isSelected
                                ? 'bg-[#003399] text-white border-[#003399] shadow-xs'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-blue-400'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => setFormData(prev => ({ ...prev, unitGroup: group, channel: ch }))}
                              className="py-0.5 text-left cursor-pointer"
                            >
                              {ch}
                            </button>
                            <button
                              type="button"
                              title={`ลบ ${ch} (ไม่ active)`}
                              onClick={() => handleRemoveChannel(group, ch)}
                              className={`p-0.5 rounded-full transition cursor-pointer ${
                                isSelected ? 'hover:bg-white/25 text-sky-100' : 'hover:bg-rose-100 text-slate-400 hover:text-rose-600'
                              }`}
                            >
                              <X size={12} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* File Import Panel (CSV / Excel / Image) */}
            <div className="px-6 py-4 bg-blue-50/50 border-b border-slate-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-[#003399] uppercase tracking-wide flex items-center gap-1.5">
                    <Upload size={14} /> นำเข้าข้อมูลจากไฟล์ (CSV / Excel / รูปภาพ)
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    รองรับ .csv (นำเข้าอัตโนมัติ), .xlsx/.xls และไฟล์รูปภาพหลักฐาน (.png, .jpg, .webp)
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#003399] hover:bg-[#002266] text-white text-xs font-bold cursor-pointer transition shadow-xs shrink-0">
                  <Upload size={14} />
                  {isImporting ? 'กำลังอ่านไฟล์...' : 'เลือกไฟล์นำเข้า'}
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls,image/png,image/jpeg,image/webp"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                </label>
              </div>

              {importPreview && (
                <div className="bg-white rounded-xl p-3.5 border border-blue-200 shadow-xs space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-800 truncate">
                      {importPreview.type === 'image' ? <ImageIcon size={15} className="text-pink-600 shrink-0" /> : <FileSpreadsheet size={15} className="text-emerald-600 shrink-0" />}
                      <span className="truncate">{importPreview.name}</span>
                    </div>
                    <button type="button" onClick={() => setImportPreview(null)} className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer">
                      <X size={15} />
                    </button>
                  </div>

                  {importPreview.type === 'image' && (
                    <div className="space-y-2">
                      <p className="text-[11px] text-slate-600">{importPreview.note}</p>
                      <img src={importPreview.url} alt={importPreview.name} className="max-h-48 rounded-lg border border-slate-200 object-contain bg-slate-50" />
                    </div>
                  )}

                  {importPreview.type === 'excel' && (
                    <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
                      {importPreview.note}
                    </p>
                  )}

                  {importPreview.type === 'csv' && (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                      <span className="text-xs text-emerald-700 font-medium">
                        พบข้อมูลพร้อมนำเข้าทั้งหมด <strong>{importPreview.count}</strong> รายการ
                      </span>
                      <button
                        type="button"
                        onClick={confirmImportCSV}
                        className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs cursor-pointer"
                      >
                        ยืนยันนำเข้า {importPreview.count} รายการ
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ปี (พ.ศ.)</label>
                  <select value={formData.year} onChange={(e) => setFormData({ ...formData, year: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                    {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">เดือน</label>
                  <select value={formData.month} onChange={(e) => setFormData({ ...formData, month: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                    {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">กลุ่มหน่วยงาน</label>
                  <select
                    value={formData.unitGroup}
                    onChange={(e) => {
                      const newGroup = e.target.value;
                      setFormData({ ...formData, unitGroup: newGroup, channel: (channelsByGroup[newGroup] || [])[0] || '' });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                  >
                    {UNIT_GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ชื่อช่องทาง / สถานี</label>
                  <select value={formData.channel} onChange={(e) => setFormData({ ...formData, channel: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                    {(channelsByGroup[formData.unitGroup] || []).map(ch => <option key={ch} value={ch}>{ch}</option>)}
                    <option value="รวมทุกช่องทาง (โอนจริง)">รวมทุกช่องทาง (โอนจริง)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">แพลตฟอร์ม</label>
                  <select value={formData.platform} onChange={(e) => setFormData({ ...formData, platform: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                    {PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">ประเภทรายได้</label>
                  <select value={formData.revenueType} onChange={(e) => setFormData({ ...formData, revenueType: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                    {REVENUE_TYPES.map(rt => <option key={rt} value={rt}>{rt}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">รายได้ (USD)</label>
                  <input type="number" step="0.01" required placeholder="0.00" value={formData.usd} onChange={(e) => setFormData({ ...formData, usd: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">อัตราแลกเปลี่ยน (THB/USD)</label>
                  <input type="number" step="0.01" required value={formData.fx} onChange={(e) => setFormData({ ...formData, fx: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">สถานะการรับเงิน</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                    <option value="โอนเงินแล้ว">โอนเงินแล้ว</option>
                    <option value="รอโอนเงิน">รอโอนเงิน</option>
                    <option value="ยอดค้างในระบบ">ยอดค้างในระบบ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">หมายเหตุเพิ่มเติม</label>
                <input type="text" placeholder="เช่น รอบโอนเงิน, รายละเอียดแคมเปญ" value={formData.note} onChange={(e) => setFormData({ ...formData, note: e.target.value })} className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
              </div>

              {/* Live Preview Box */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 flex flex-wrap justify-between gap-4 text-sm">
                <div><span className="text-slate-500">ก่อน VAT (THB):</span> <strong className="text-[#003399]">฿{((parseFloat(formData.usd) || 0) * (parseFloat(formData.fx) || 0)).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
                <div><span className="text-slate-500">รวม VAT 7% (THB):</span> <strong className="text-[#7B2CBF]">฿{(((parseFloat(formData.usd) || 0) * (parseFloat(formData.fx) || 0)) * 1.07).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="submit" className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#003399] hover:bg-[#002266] text-white font-bold text-sm shadow-md transition cursor-pointer">
                  <Save size={18} /> บันทึก
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ==================== TAB 3: DATA TABLE ==================== */}
        {activeTab === 'data' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Table Header with Real-time Date & Time */}
            <div className="bg-gradient-to-r from-[#00287A] via-[#003399] to-[#0052CC] px-5 py-3.5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers size={18} className="text-amber-300" />
                <span className="font-bold text-sm sm:text-base">
                  ตารางข้อมูลรายได้สินทรัพย์ดิจิทัลทั้งหมด ({filteredRecords.length} รายการ)
                </span>
              </div>
              <div className="flex items-center gap-2 bg-white/15 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-white/20 backdrop-blur-xs">
                <Clock size={15} className="text-amber-300 animate-pulse" />
                <span>{formattedDateTime}</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#003399] text-white text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">ปี/เดือน</th>
                    <th className="px-4 py-3">กลุ่มหน่วยงาน / ช่องทาง</th>
                    <th className="px-4 py-3">แพลตฟอร์ม</th>
                    <th className="px-4 py-3">ประเภทรายได้</th>
                    <th className="px-4 py-3 text-right">USD</th>
                    <th className="px-4 py-3 text-right">ก่อน VAT (THB)</th>
                    <th className="px-4 py-3 text-center">สถานะ</th>
                    {isAdmin && <th className="px-4 py-3 text-center print:hidden">จัดการ</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3 font-medium whitespace-nowrap">{r.month} {r.year}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-800">{r.channel}</div>
                        <div className="text-xs text-slate-500">{r.unitGroup}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2 whitespace-nowrap">
                          <PlatformLogo platformId={r.platform} size={22} />
                          <span className="font-medium">{r.platform}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">{r.revenueType}</td>
                      <td className="px-4 py-3 text-right font-mono">${Number(r.usd).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3 text-right font-bold text-[#003399] font-mono">฿{Number(r.thbExclVat).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium whitespace-nowrap ${
                          r.status === 'โอนเงินแล้ว' ? 'bg-emerald-100 text-emerald-700' :
                          r.status === 'รอโอนเงิน' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          {r.status}
                        </span>
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3 text-center print:hidden">
                          <div className="flex items-center justify-center gap-1">
                            <button onClick={() => startEdit(r)} title="แก้ไข" className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 cursor-pointer"><Edit2 size={15} /></button>
                            <button onClick={() => setDeleteTargetId(r.id)} title="ลบ" className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"><Trash2 size={15} /></button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                  {filteredRecords.length === 0 && (
                    <tr><td colSpan={isAdmin ? 8 : 7} className="text-center py-8 text-slate-400">ไม่พบข้อมูลตามเงื่อนไขที่ค้นหา</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Footer with Developer Credit */}
      <footer className="bg-slate-900 text-slate-300 py-4 px-4 text-center text-xs mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2569 บริษัท อสมท จำกัด (มหาชน) — MCOT Digital Revenue & Performance Dashboard</span>
          <span className="text-sky-300 font-medium">ผู้พัฒนาระบบ: bhornsuree.wo@mcot.net (คุณบุ๋ม)</span>
        </div>
      </footer>
    </div>
  );
}
