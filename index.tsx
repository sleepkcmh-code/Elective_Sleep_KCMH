import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Trash2,
  Download,
  Database,
  X,
  MapPin,
  Building,
  RefreshCw,
  Edit3,
  CheckCircle,
  AlertTriangle,
  UserX,
  PlusCircle,
  Clock,
  Settings,
  UserCheck,
  RotateCcw
} from 'lucide-react';

const THAI_HOLIDAYS_2026 = {
  '2026-01-01': 'วันขึ้นปีใหม่',
  '2026-03-03': 'วันมาฆบูชา',
  '2026-04-06': 'วันจักรี',
  '2026-04-13': 'วันสงกรานต์',
  '2026-04-14': 'วันสงกรานต์',
  '2026-04-15': 'วันสงกรานต์',
  '2026-05-01': 'วันแรงงานแห่งชาติ',
  '2026-05-04': 'วันฉัตรมงคล',
  '2026-05-22': 'วันวิสาขบูชา',
  '2026-06-03': 'วันเฉลิมพระชนมพรรษา สมเด็จพระนางเจ้าฯ พระบรมราชินี',
  '2026-07-28': 'วันเฉลิมพระชนมพรรษา พระบาทสมเด็จพระเจ้าอยู่หัว',
  '2026-07-29': 'วันอาสาฬหบูชา',
  '2026-08-12': 'วันแม่แห่งชาติ',
  '2026-10-13': 'วันคล้ายวันสวรรคต ร.9',
  '2026-10-23': 'วันปิยมหาราช',
  '2026-12-05': 'วันพ่อแห่งชาติ',
  '2026-12-10': 'วันรัฐธรรมนูญ',
  '2026-12-31': 'วันสิ้นปี'
};

const DEFAULT_INSTITUTES = ['CU', 'RAMA', 'SI', 'Vachira', 'TU'];
const DEFAULT_SPECIALTIES = ['Chest', 'Sleep', 'Neuromed', 'Medicine'];
const DEFAULT_ATTENDING_DOCTORS = ['อ.นฤชา', 'อ.ณัฐวรรณ', 'อ.ปุณฑริก', 'อ.บุษราคัม'];

export default function App() {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 0, 1));
  const [trainees, setTrainees] = useState([
    { id: '1', name: 'พญ.สมหญิง ใจดี', institute: 'CU', specialty: 'Sleep', startDate: '2026-01-01', endDate: '2026-01-31' },
    { id: '2', name: 'นพ.รักชาติ ยิ่งชีพ', institute: 'RAMA', specialty: 'Chest', startDate: '2026-01-01', endDate: '2026-01-31' }
  ]);

  const [attendingDoctors, setAttendingDoctors] = useState(DEFAULT_ATTENDING_DOCTORS);
  const [newAttendingInput, setNewAttendingInput] = useState('');
  const [attendingAbsences, setAttendingAbsences] = useState({});
  const [customAttendingMap, setCustomAttendingMap] = useState({});
  const [customActivities, setCustomActivities] = useState({});

  // UI Modal States
  const [isTraineeModalOpen, setIsTraineeModalOpen] = useState(false);
  const [isAbsenceModalOpen, setIsAbsenceModalOpen] = useState(false);
  const [isCustomActModalOpen, setIsCustomActModalOpen] = useState(false);
  const [isSheetModalOpen, setIsSheetModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState(null);
  const [selectedDayDetail, setSelectedDayDetail] = useState(null);

  // Absence Form State
  const [absenceDate, setAbsenceDate] = useState('2026-01-05');
  const [absenceDoc, setAbsenceDoc] = useState('อ.นฤชา');

  // Custom Activity Form State
  const [actTargetDate, setActTargetDate] = useState('2026-01-05');
  const [newActTitle, setNewActTitle] = useState('');
  const [newActTime, setNewActTime] = useState('09:00 - 12:00');
  const [newActDoc, setNewActDoc] = useState('');
  const [newActLocation, setNewActLocation] = useState('');

  // Trainee Form State
  const [newTraineeName, setNewTraineeName] = useState('');
  const [newTraineeInstitute, setNewTraineeInstitute] = useState('CU');
  const [customInstitute, setCustomInstitute] = useState('');
  const [newTraineeSpecialty, setNewTraineeSpecialty] = useState('Sleep');
  const [customSpecialty, setCustomSpecialty] = useState('');
  const [newTraineeStartDate, setNewTraineeStartDate] = useState('2026-01-01');
  const [newTraineeEndDate, setNewTraineeEndDate] = useState('2026-01-31');

  // OPD Attending Override State
  const [editingOpdDoc, setEditingOpdDoc] = useState('');
  const [selectedOpdPreset, setSelectedOpdPreset] = useState('CUSTOM');

  // Google Sheets Config
  const [sheetUrl, setSheetUrl] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const handleSaveGoogleSheetsConfig = () => {
    localStorage.setItem('elective_sheet_url', sheetUrl);
    setIsSheetModalOpen(false);
    fetchDataFromGoogleSheets();
  };

  const fetchDataFromGoogleSheets = async () => {
    const url = sheetUrl || localStorage.getItem('elective_sheet_url');
    if (!url) return;
    setIsSyncing(true);
    try {
      const res = await fetch(url);
      const data = await res.json();
      if (data) {
        if (data.trainees) setTrainees(data.trainees);
        if (data.attendingDoctors) setAttendingDoctors(data.attendingDoctors);
        if (data.attendingAbsences) setAttendingAbsences(data.attendingAbsences);
        if (data.customAttendingMap) setCustomAttendingMap(data.customAttendingMap);
        if (data.customActivities) setCustomActivities(data.customActivities);
      }
    } catch (e) {
      console.error('Error loading Google Sheet data:', e);
    } finally {
      setIsSyncing(false);
    }
  };

  const saveToGoogleSheets = async (updatedData) => {
    const url = sheetUrl || localStorage.getItem('elective_sheet_url');
    if (!url) return;
    try {
      const payload = {
        trainees: updatedData.trainees !== undefined ? updatedData.trainees : trainees,
        attendingDoctors: updatedData.attendingDoctors !== undefined ? updatedData.attendingDoctors : attendingDoctors,
        attendingAbsences: updatedData.attendingAbsences !== undefined ? updatedData.attendingAbsences : attendingAbsences,
        customAttendingMap: updatedData.customAttendingMap !== undefined ? updatedData.customAttendingMap : customAttendingMap,
        customActivities: updatedData.customActivities !== undefined ? updatedData.customActivities : customActivities
      };
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {
      console.error('Error saving to Google Sheets:', e);
    }
  };

  useEffect(() => {
    const savedUrl = localStorage.getItem('elective_sheet_url');
    if (savedUrl) {
      setSheetUrl(savedUrl);
      fetchDataFromGoogleSheets();
    }
  }, []);

  const handleAddAttendingDoctor = (nameToAdd) => {
    const docName = (nameToAdd || newAttendingInput).trim();
    if (!docName) return;
    if (!attendingDoctors.includes(docName)) {
      const updated = [...attendingDoctors, docName];
      setAttendingDoctors(updated);
      saveToGoogleSheets({ attendingDoctors: updated });
      setExportMessage({ type: 'success', text: `เพิ่มอาจารย์ ${docName} เข้าในระบบเรียบร้อยแล้ว` });
      setTimeout(() => setExportMessage(null), 3000);
    }
    setNewAttendingInput('');
  };

  const handleRemoveAttendingDoctor = (docName) => {
    if (attendingDoctors.length <= 1) return;
    const updated = attendingDoctors.filter(d => d !== docName);
    setAttendingDoctors(updated);
    saveToGoogleSheets({ attendingDoctors: updated });
  };

  const handleAddTrainee = (e) => {
    e.preventDefault();
    if (!newTraineeName.trim()) return;

    const finalInstitute = newTraineeInstitute === 'OTHER' ? customInstitute.trim() : newTraineeInstitute;
    const finalSpecialty = newTraineeSpecialty === 'OTHER' ? customSpecialty.trim() : newTraineeSpecialty;

    const newEntry = {
      id: Date.now().toString(),
      name: newTraineeName.trim(),
      institute: finalInstitute || 'CU',
      specialty: finalSpecialty || 'Sleep',
      startDate: newTraineeStartDate,
      endDate: newTraineeEndDate
    };

    const updated = [...trainees, newEntry];
    setTrainees(updated);
    saveToGoogleSheets({ trainees: updated });

    setNewTraineeName('');
    setCustomInstitute('');
    setCustomSpecialty('');
    setIsTraineeModalOpen(false);
  };

  const handleRemoveTrainee = (id) => {
    const updated = trainees.filter((t) => t.id !== id);
    setTrainees(updated);
    saveToGoogleSheets({ trainees: updated });
  };

  const handleAddAbsence = (e) => {
    e.preventDefault();
    if (!absenceDate || !absenceDoc) return;

    const currentList = attendingAbsences[absenceDate] || [];
    if (!currentList.includes(absenceDoc)) {
      const updatedList = [...currentList, absenceDoc];
      const updated = { ...attendingAbsences, [absenceDate]: updatedList };
      setAttendingAbsences(updated);
      saveToGoogleSheets({ attendingAbsences: updated });

      if (selectedDayDetail && selectedDayDetail.dateStr === absenceDate) {
        const thisDate = new Date(absenceDate);
        setSelectedDayDetail({
          ...selectedDayDetail,
          activities: getActivitiesForDate(thisDate, updated)
        });
      }
    }
    setExportMessage({ type: 'success', text: `บันทึกวันลา ${absenceDoc} ในวันที่ ${absenceDate} เรียบร้อยแล้ว` });
    setTimeout(() => setExportMessage(null), 3000);
  };

  const handleRemoveAbsence = (dateStr, docName) => {
    const currentList = attendingAbsences[dateStr] || [];
    const updatedList = currentList.filter(d => d !== docName);
    const updated = { ...attendingAbsences };
    if (updatedList.length === 0) {
      delete updated[dateStr];
    } else {
      updated[dateStr] = updatedList;
    }
    setAttendingAbsences(updated);
    saveToGoogleSheets({ attendingAbsences: updated });

    if (selectedDayDetail && selectedDayDetail.dateStr === dateStr) {
      const thisDate = new Date(dateStr);
      setSelectedDayDetail({
        ...selectedDayDetail,
        activities: getActivitiesForDate(thisDate, updated)
      });
    }
  };

  const handleToggleAbsenceForDay = (dateStr, docName) => {
    const currentList = attendingAbsences[dateStr] || [];
    let updatedList;
    if (currentList.includes(docName)) {
      updatedList = currentList.filter(d => d !== docName);
    } else {
      updatedList = [...currentList, docName];
    }

    const updated = { ...attendingAbsences };
    if (updatedList.length === 0) {
      delete updated[dateStr];
    } else {
      updated[dateStr] = updatedList;
    }

    setAttendingAbsences(updated);
    saveToGoogleSheets({ attendingAbsences: updated });

    if (selectedDayDetail && selectedDayDetail.dateStr === dateStr) {
      const thisDate = new Date(dateStr);
      setSelectedDayDetail({
        ...selectedDayDetail,
        activities: getActivitiesForDate(thisDate, updated)
      });
    }
  };

  const getActivitiesForDate = (
    dateObj,
    absencesMap = attendingAbsences,
    attendingMap = customAttendingMap,
    activitiesMap = customActivities
  ) => {
    const dateStr = dateObj.toISOString().split('T')[0];
    const dayOfWeek = dateObj.getDay(); // 0 = Sun, 1 = Mon, ...

    // Check if Public Holiday -> Suppress all regular routine activities
    if (THAI_HOLIDAYS_2026[dateStr]) {
      return [{ title: `🎉 วันหยุด: ${THAI_HOLIDAYS_2026[dateStr]}`, isHoliday: true }];
    }

    const activeTrainees = trainees.filter(t => dateStr >= t.startDate && dateStr <= t.endDate);
    const hasChestTrainee = activeTrainees.some(t => t.specialty.toLowerCase() === 'chest');

    const list = [];
    const absences = absencesMap[dateStr] || [];

    // Monday Activities
    if (dayOfWeek === 1) {
      let docName = attendingMap[`${dateStr}_mon_opd`];
      if (!docName) {
        const isNarucha = dateObj.getDate() % 2 !== 0;
        let defaultDoc = isNarucha ? 'อ.นฤชา' : 'อ.ณัฐวรรณ';
        let altDoc = isNarucha ? 'อ.ณัฐวรรณ' : 'อ.นฤชา';
        docName = absences.includes(defaultDoc) ? `${altDoc} (แทน ${defaultDoc})` : defaultDoc;
      }
      list.push({
        id: `mon_opd_${dateStr}`,
        title: 'OPD sleep ภปร. 17',
        time: '13:00 - 16:00',
        doc: docName,
        badgeColor: 'bg-blue-100 text-blue-900 border-blue-200'
      });
    }

    // Tuesday Activities
    if (dayOfWeek === 2) {
      list.push({
        id: `tue_journal_${dateStr}`,
        title: 'Journal sleep',
        time: '09:00 - 10:00',
        location: 'ตึกไนติงเกล ชั้น 2',
        badgeColor: 'bg-amber-100 text-amber-900 border-amber-200'
      });

      let docName = attendingMap[`${dateStr}_tue_opd`];
      if (!docName) {
        docName = absences.includes('อ.ปุณฑริก') ? 'อ.บุษราคัม (แทน อ.ปุณฑริก)' : 'อ.ปุณฑริก';
      }
      list.push({
        id: `tue_opd_${dateStr}`,
        title: 'OPD sleep ภปร. 17',
        time: '13:00 - 16:00',
        doc: docName,
        badgeColor: 'bg-emerald-100 text-emerald-900 border-emerald-200'
      });
    }

    // Wednesday Activities
    if (dayOfWeek === 3) {
      list.push({
        id: `wed_topic_${dateStr}`,
        title: 'Sleep fellow topic',
        time: '09:00 - 12:00',
        location: 'รัตนวิทยาพัฒน์ ชั้น 17',
        badgeColor: 'bg-purple-100 text-purple-900 border-purple-200'
      });
    }

    // Thursday Activities (Chest Specific)
    if (dayOfWeek === 4) {
      if (hasChestTrainee) {
        list.push({
          id: `thu_xray_${dateStr}`,
          title: 'X-ray conference (เฉพาะ Chest)',
          time: '10:30 - 12:00',
          location: 'ภูมิสิริ ชั้น 7',
          badgeColor: 'bg-rose-100 text-rose-900 border-rose-200 font-medium'
        });
        list.push({
          id: `thu_ph_${dateStr}`,
          title: 'PH clinic จท.13 (เฉพาะ Chest)',
          time: '13:00 - 16:00',
          badgeColor: 'bg-teal-100 text-teal-900 border-teal-200 font-medium'
        });
      }
    }

    // Custom manually added activities
    if (activitiesMap[dateStr]) {
      activitiesMap[dateStr].forEach((act, actIdx) => list.push({ ...act, id: act.id || `custom_${dateStr}_${actIdx}`, isCustom: true }));
    }

    return list;
  };

  const loadHtml2Canvas = () => {
    return new Promise((resolve, reject) => {
      if (window.html2canvas) return resolve(window.html2canvas);
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
      script.onload = () => resolve(window.html2canvas);
      script.onerror = () => reject(new Error('ไม่สามารถโหลดสคริปต์สร้างรูปภาพได้'));
      document.head.appendChild(script);
    });
  };

  const handleExportPNG = async () => {
    setIsExporting(true);
    setExportMessage(null);
    try {
      const html2canvas = await loadHtml2Canvas();
      const printElement = document.getElementById('dashboard-export-area');

      if (!printElement) {
        throw new Error('ไม่พบพื้นที่ที่ต้องการบันทึกภาพ');
      }

      await new Promise(r => setTimeout(r, 200));

      const canvas = await html2canvas(printElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc) => {
          const exportArea = clonedDoc.getElementById('dashboard-export-area');
          if (exportArea) {
            exportArea.style.width = '1280px';
            exportArea.style.maxWidth = 'none';
            exportArea.style.padding = '24px';
            exportArea.style.backgroundColor = '#ffffff';

            const fontStyle = clonedDoc.createElement('style');
            fontStyle.innerHTML = `
              @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap');
              * { font-family: 'Sarabun', sans-serif !important; box-sizing: border-box !important; }
              .activity-box { margin-bottom: 6px !important; padding: 6px 8px !important; display: block !important; clear: both !important; }
              .activity-title { font-size: 11px !important; line-height: 1.4 !important; display: block !important; font-weight: 700 !important; }
              .activity-time, .activity-doc, .activity-loc { font-size: 10px !important; line-height: 1.3 !important; display: block !important; margin-top: 2px !important; }
              .trainee-badge { display: inline-block !important; font-size: 9px !important; line-height: 1.3 !important; padding: 2px 4px !important; margin: 2px !important; }
            `;
            clonedDoc.head.appendChild(fontStyle);
          }
        }
      });

      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Elective_Schedule_${year}_${String(month + 1).padStart(2, '0')}.png`;
      link.href = image;
      link.click();
      setExportMessage({ type: 'success', text: 'บันทึกรูปภาพเรียบร้อยแล้ว!' });
    } catch (error) {
      console.error('Failed to export image:', error);
      setExportMessage({ type: 'error', text: 'เกิดข้อผิดพลาดในการสร้างรูปภาพ กรุณาลองใหม่อีกครั้ง' });
    } finally {
      setIsExporting(false);
      setTimeout(() => setExportMessage(null), 4000);
    }
  };

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const handleAddCustomActivity = (dateStr) => {
    if (!newActTitle.trim()) return;
    const newEntry = {
      id: `custom_${dateStr}_${Date.now()}`,
      title: newActTitle.trim(),
      time: newActTime,
      doc: newActDoc.trim() || undefined,
      location: newActLocation.trim() || undefined,
      badgeColor: 'bg-indigo-100 text-indigo-900 border-indigo-200 font-medium'
    };

    const currentList = customActivities[dateStr] || [];
    const updated = { ...customActivities, [dateStr]: [...currentList, newEntry] };
    setCustomActivities(updated);
    saveToGoogleSheets({ customActivities: updated });

    setNewActTitle('');
    setNewActDoc('');
    setNewActLocation('');
    setIsCustomActModalOpen(false);

    if (selectedDayDetail && selectedDayDetail.dateStr === dateStr) {
      const thisDate = new Date(dateStr);
      setSelectedDayDetail({
        ...selectedDayDetail,
        activities: getActivitiesForDate(thisDate, attendingAbsences, customAttendingMap, updated)
      });
    }
  };

  const handleRemoveCustomActivity = (dateStr, actId) => {
    const currentList = customActivities[dateStr] || [];
    const updatedList = currentList.filter(a => a.id !== actId);
    const updated = { ...customActivities, [dateStr]: updatedList };
    setCustomActivities(updated);
    saveToGoogleSheets({ customActivities: updated });

    if (selectedDayDetail && selectedDayDetail.dateStr === dateStr) {
      const thisDate = new Date(dateStr);
      setSelectedDayDetail({
        ...selectedDayDetail,
        activities: getActivitiesForDate(thisDate, attendingAbsences, customAttendingMap, updated)
      });
    }
  };

  const handleOpenDayDetail = (dateStr, dayNum, activities, activeTrainees) => {
    const thisDate = new Date(dateStr);
    const dayOfWeek = thisDate.getDay();
    const key = dayOfWeek === 1 ? `${dateStr}_mon_opd` : `${dateStr}_tue_opd`;
    
    const opdAct = activities.find(a => a.title.includes('OPD sleep'));
    let currentDoc = opdAct ? opdAct.doc : '';
    if (customAttendingMap[key]) {
      currentDoc = customAttendingMap[key];
    }

    setEditingOpdDoc(currentDoc);
    if (attendingDoctors.includes(currentDoc)) {
      setSelectedOpdPreset(currentDoc);
    } else {
      setSelectedOpdPreset('CUSTOM');
    }

    setSelectedDayDetail({ dateStr, dayNum, activities, activeTrainees });
  };

  const handleSaveOpdAttendingOverride = (dateStr, dayOfWeek) => {
    const key = dayOfWeek === 1 ? `${dateStr}_mon_opd` : `${dateStr}_tue_opd`;
    const docName = selectedOpdPreset === 'CUSTOM' ? editingOpdDoc.trim() : selectedOpdPreset;
    
    const updatedMap = { ...customAttendingMap, [key]: docName || undefined };
    setCustomAttendingMap(updatedMap);
    saveToGoogleSheets({ customAttendingMap: updatedMap });

    const thisDate = new Date(dateStr);
    setSelectedDayDetail({
      ...selectedDayDetail,
      activities: getActivitiesForDate(thisDate, attendingAbsences, updatedMap, customActivities)
    });
  };

  const handleResetOpdAttendingOverride = (dateStr, dayOfWeek) => {
    const key = dayOfWeek === 1 ? `${dateStr}_mon_opd` : `${dateStr}_tue_opd`;
    const updatedMap = { ...customAttendingMap };
    delete updatedMap[key];
    setCustomAttendingMap(updatedMap);
    saveToGoogleSheets({ customAttendingMap: updatedMap });

    const thisDate = new Date(dateStr);
    const newActs = getActivitiesForDate(thisDate, attendingAbsences, updatedMap, customActivities);
    const opdAct = newActs.find(a => a.title.includes('OPD sleep'));
    
    setEditingOpdDoc(opdAct ? opdAct.doc : '');
    setSelectedOpdPreset('CUSTOM');

    setSelectedDayDetail({
      ...selectedDayDetail,
      activities: newActs
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-3 md:p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header Notification Banner */}
        {exportMessage && (
          <div className={`p-3 rounded-xl flex items-center gap-2 text-sm font-medium ${
            exportMessage.type === 'success' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300'
          }`}>
            {exportMessage.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span>{exportMessage.text}</span>
          </div>
        )}

        <header className="bg-white dark:bg-slate-800 rounded-2xl p-4 md:p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-blue-600 text-white rounded-xl shadow-sm">
                <CalendarIcon className="w-6 h-6" />
              </span>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                ตารางจัดหมุนเวียน Fellow & Resident Elective
              </h1>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              ตารางกิจกรรมวิชาการและการออกตรวจคลินิก ประจำเดือน
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            <button
              onClick={() => setIsTraineeModalOpen(true)}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-xs md:text-sm transition-all shadow-sm cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ เพิ่ม Fellow/Resident</span>
            </button>

            <button
              onClick={() => setIsAbsenceModalOpen(true)}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-medium text-xs md:text-sm transition-all shadow-sm cursor-pointer"
            >
              <UserX className="w-4 h-4" />
              <span>🌴 วันลาอาจารย์</span>
            </button>

            <button
              onClick={() => setIsCustomActModalOpen(true)}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-xs md:text-sm transition-all shadow-sm cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>➕ เพิ่มกิจกรรมพิเศษ</span>
            </button>

            <button
              onClick={() => setIsSheetModalOpen(true)}
              className={`flex-1 lg:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl font-medium text-xs md:text-sm border transition-all cursor-pointer ${
                sheetUrl
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200'
              }`}
            >
              <Database className="w-4 h-4" />
              <span>{sheetUrl ? 'Google Sheets (Connected)' : '🌐 เชื่อม Google Sheets'}</span>
            </button>

            <button
              onClick={handleExportPNG}
              disabled={isExporting}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 rounded-xl font-medium text-xs md:text-sm transition-all shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {isExporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span>{isExporting ? 'กำลังสร้างภาพ...' : 'Export PNG'}</span>
            </button>
          </div>
        </header>

        {}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <Building className="w-4 h-4 text-blue-500" />
              <span>รายชื่อ Resident / Fellow Elective ทั้งหมด ({trainees.length} คน)</span>
            </h2>
          </div>

          {trainees.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-1">ยังไม่มีรายชื่อผู้เข้ารับฝึกอบรม กดปุ่ม "+ เพิ่ม Fellow/Resident" เพื่อเริ่มเพิ่มข้อมูล</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {trainees.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-700/60 rounded-xl text-xs font-medium border border-slate-200 dark:border-slate-600"
                >
                  <span className="px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-[10px] font-bold">
                    [{t.institute}]
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">{t.name}</span>
                  <span className="text-slate-500 dark:text-slate-400">({t.specialty})</span>
                  <button
                    onClick={() => handleRemoveTrainee(t.id)}
                    className="text-slate-400 hover:text-rose-500 transition-colors ml-1 cursor-pointer"
                    title="ลบ"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {}
        <div id="dashboard-export-area" className="bg-white dark:bg-slate-800 rounded-2xl p-4 md:p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          {/* Month Navigation */}
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg md:text-xl font-bold text-slate-800 dark:text-slate-100">
              {new Date(year, month).toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })}
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={prevMonth}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextMonth}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Days of Week Header */}
          <div className="grid grid-cols-7 gap-1 md:gap-2 mb-2 text-center text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400">
            {['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'].map((d, i) => (
              <div key={i} className={`py-2 rounded-lg ${i === 0 || i === 6 ? 'text-rose-500' : ''}`}>
                {d}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 md:gap-2">
            {/* Empty Offset Days */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[110px] md:min-h-[140px] bg-slate-50/50 dark:bg-slate-900/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-800" />
            ))}

            {/* Days in Month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const thisDate = new Date(year, month, dayNum);
              const dateStr = thisDate.toISOString().split('T')[0];
              const isWeekend = thisDate.getDay() === 0 || thisDate.getDay() === 6;
              const isHoliday = !!THAI_HOLIDAYS_2026[dateStr];
              const activities = getActivitiesForDate(thisDate);

              const activeTrainees = trainees.filter((t) => dateStr >= t.startDate && dateStr <= t.endDate);

              return (
                <div
                  key={dayNum}
                  onClick={() => handleOpenDayDetail(dateStr, dayNum, activities, activeTrainees)}
                  className={`min-h-[110px] md:min-h-[140px] p-2 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isHoliday
                      ? 'bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40'
                      : isWeekend
                      ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800'
                      : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className={`text-xs md:text-sm font-bold ${isWeekend || isHoliday ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'}`}>
                        {dayNum}
                      </span>
                      {isHoliday && (
                        <span className="text-[9px] px-1 py-0.5 bg-rose-100 dark:bg-rose-900 text-rose-800 dark:text-rose-200 rounded font-semibold truncate max-w-[80px]">
                          {THAI_HOLIDAYS_2026[dateStr]}
                        </span>
                      )}
                    </div>

                    {/* Activities Box List */}
                    <div className="block">
                      {activities.map((act, actIdx) => (
                        <div
                          key={actIdx}
                          className={`activity-box p-1.5 rounded-lg text-[11px] mb-1.5 block ${
                            act.isHoliday
                              ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-200 font-bold border border-rose-200 dark:border-rose-800'
                              : `${act.badgeColor} border`
                          }`}
                        >
                          <div className="activity-title font-bold block truncate" style={{ lineHeight: '1.4' }}>
                            {act.title}
                          </div>
                          {act.time && (
                            <div className="activity-time text-[10px] opacity-90 block mt-0.5" style={{ lineHeight: '1.3' }}>
                              ⏱️ {act.time}
                            </div>
                          )}
                          {act.doc && (
                            <div className="activity-doc text-[10px] font-semibold block truncate mt-0.5" style={{ lineHeight: '1.3' }}>
                              👨‍⚕️ {act.doc}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Active Trainees Indicator */}
                  {activeTrainees.length > 0 && (
                    <div className="mt-1 pt-1 border-t border-slate-100 dark:border-slate-800 flex flex-wrap">
                      {activeTrainees.slice(0, 2).map((t) => (
                        <span
                          key={t.id}
                          className="trainee-badge text-[9px] px-1 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded mr-1 mb-1 max-w-[90px] inline-block truncate"
                          style={{ lineHeight: '1.3' }}
                        >
                          [{t.institute}] {t.name.split(' ')[0]}
                        </span>
                      ))}
                      {activeTrainees.length > 2 && (
                        <span className="trainee-badge text-[9px] text-slate-400 inline-block mb-1" style={{ lineHeight: '1.3' }}>
                          +{activeTrainees.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {}
          <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-2">
            <div className="font-semibold text-slate-800 dark:text-slate-200">📌 หมายเหตุสถานที่กิจกรรม:</div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                <span><strong>Journal sleep:</strong> ตึกไนติงเกล ชั้น 2 (9.00-10.00 น.)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-purple-500" />
                <span><strong>Sleep Fellow Topic:</strong> รัตนวิทยาพัฒน์ ชั้น 17 (9.00-12.00 น.)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                <span><strong>X-ray Conference (เฉพาะ Chest):</strong> ภูมิสิริ ชั้น 7 (10.30-12.00 น.)</span>
              </div>
            </div>
            <div className="text-amber-700 dark:text-amber-400 font-bold pt-2 text-sm border-t border-slate-100 dark:border-slate-800">
              *** PSG interpretation, Sleep consultation round: To be announced
            </div>
          </div>
        </div>
      </div>

      {}
      {isTraineeModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full shadow-xl border border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                เพิ่ม resident/fellow elective
              </h3>
              <button onClick={() => setIsTraineeModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddTrainee} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  ชื่อ-นามสกุล
                </label>
                <input
                  type="text"
                  required
                  value={newTraineeName}
                  onChange={(e) => setNewTraineeName(e.target.value)}
                  placeholder="เช่น พญ.ใจดี มีสุข"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  สถาบัน
                </label>
                <select
                  value={newTraineeInstitute}
                  onChange={(e) => setNewTraineeInstitute(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {DEFAULT_INSTITUTES.map((inst) => (
                    <option key={inst} value={inst}>{inst}</option>
                  ))}
                  <option value="OTHER">+ พิมพ์สถาบันเพิ่ม...</option>
                </select>

                {newTraineeInstitute === 'OTHER' && (
                  <input
                    type="text"
                    required
                    value={customInstitute}
                    onChange={(e) => setCustomInstitute(e.target.value)}
                    placeholder="ระบุชื่อสถาบัน..."
                    className="w-full mt-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  สาขาที่ฝึกอบรม
                </label>
                <select
                  value={newTraineeSpecialty}
                  onChange={(e) => setNewTraineeSpecialty(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {DEFAULT_SPECIALTIES.map((sp) => (
                    <option key={sp} value={sp}>{sp}</option>
                  ))}
                  <option value="OTHER">+ พิมพ์สาขาเพิ่ม...</option>
                </select>

                {newTraineeSpecialty === 'OTHER' && (
                  <input
                    type="text"
                    required
                    value={customSpecialty}
                    onChange={(e) => setCustomSpecialty(e.target.value)}
                    placeholder="ระบุชื่อสาขา..."
                    className="w-full mt-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    วันที่เริ่ม
                  </label>
                  <input
                    type="date"
                    required
                    value={newTraineeStartDate}
                    onChange={(e) => setNewTraineeStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    วันที่สิ้นสุด
                  </label>
                  <input
                    type="date"
                    required
                    value={newTraineeEndDate}
                    onChange={(e) => setNewTraineeEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsTraineeModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl shadow-sm cursor-pointer"
                >
                  บันทึกข้อมูล
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {}
      {isAbsenceModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-xl border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <UserX className="w-5 h-5 text-amber-500" />
                <span>จัดการอาจารย์แพทย์และวันลา</span>
              </h3>
              <button onClick={() => setIsAbsenceModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Add Attending Doctor */}
            <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-800 space-y-2">
              <label className="block text-xs font-bold text-blue-900 dark:text-blue-200">➕ เพิ่มรายชื่ออาจารย์แพทย์ใหม่ในระบบ OPD</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAttendingInput}
                  onChange={(e) => setNewAttendingInput(e.target.value)}
                  placeholder="เช่น อ.สมชาย, อ.วิภา..."
                  className="flex-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddAttendingDoctor()}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
                >
                  + เพิ่มอาจารย์
                </button>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 self-center">รายชื่อปัจจุบัน:</span>
                {attendingDoctors.map((doc) => (
                  <span key={doc} className="px-2 py-0.5 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded border border-slate-200 dark:border-slate-600 text-[11px] font-medium flex items-center gap-1">
                    {doc}
                    {attendingDoctors.length > 1 && (
                      <button onClick={() => handleRemoveAttendingDoctor(doc)} className="text-slate-400 hover:text-rose-500 cursor-pointer">×</button>
                    )}
                  </span>
                ))}
              </div>
            </div>

            <form onSubmit={handleAddAbsence} className="space-y-3 bg-amber-50 dark:bg-amber-950/30 p-3.5 rounded-xl border border-amber-200 dark:border-amber-800">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">เลือกวันที่อาจารย์ไม่อยู่</label>
                  <input
                    type="date"
                    required
                    value={absenceDate}
                    onChange={(e) => setAbsenceDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">อาจารย์ที่ไม่อยู่</label>
                  <select
                    value={absenceDoc}
                    onChange={(e) => setAbsenceDoc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                  >
                    {attendingDoctors.map((doc) => (
                      <option key={doc} value={doc}>{doc}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
              >
                + บันทึกการลาอาจารย์
              </button>
            </form>

            <div>
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2">รายการวันลาอาจารย์ปัจจุบัน</h4>
              {Object.keys(attendingAbsences).length === 0 ? (
                <p className="text-xs text-slate-400 italic">ยังไม่มีการบันทึกวันลาอาจารย์</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {Object.entries(attendingAbsences).map(([dStr, docs]) => (
                    <div key={dStr} className="flex justify-between items-center p-2 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-600 text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">📅 {dStr}</span>
                      <div className="flex gap-1">
                        {docs.map((doc) => (
                          <span key={doc} className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded font-semibold flex items-center gap-1">
                            {doc}
                            <button
                              type="button"
                              onClick={() => handleRemoveAbsence(dStr, doc)}
                              className="hover:text-rose-900 cursor-pointer"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {}
      {isCustomActModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-md w-full shadow-xl border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-500" />
                <span>เพิ่มกิจกรรมพิเศษ</span>
              </h3>
              <button onClick={() => setIsCustomActModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">วันที่จัดกิจกรรม</label>
                <input
                  type="date"
                  value={actTargetDate}
                  onChange={(e) => setActTargetDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">ชื่อกิจกรรม *</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น Special Lecture, Case Round..."
                  value={newActTitle}
                  onChange={(e) => setNewActTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">ช่วงเวลา</label>
                  <input
                    type="text"
                    placeholder="เช่น 09:00 - 12:00"
                    value={newActTime}
                    onChange={(e) => setNewActTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">อาจารย์คุมกิจกรรม</label>
                  <input
                    type="text"
                    placeholder="เช่น อ.สมชาย"
                    value={newActDoc}
                    onChange={(e) => setNewActDoc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">สถานที่จัด</label>
                <input
                  type="text"
                  placeholder="เช่น ห้องประชุมชั้น 3..."
                  value={newActLocation}
                  onChange={(e) => setNewActLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCustomActModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={() => handleAddCustomActivity(actTargetDate)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl shadow-sm cursor-pointer"
                >
                  บันทึกกิจกรรม
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {}
      {isSheetModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-xl border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-500" />
                <span>เชื่อมต่อ Google Sheets Database</span>
              </h3>
              <button onClick={() => setIsSheetModalOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                ใส่ Web App URL ที่ได้จาก Google Apps Script เพื่อเปิดใช้งานการซิงค์ข้อมูล Real-time แบบอัตโนมัติ
              </p>

              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  Google Web App URL
                </label>
                <input
                  type="url"
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsSheetModalOpen(false)}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleSaveGoogleSheetsConfig}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl shadow-sm cursor-pointer"
                >
                  บันทึกและดึงข้อมูล
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {}
      {selectedDayDetail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-xl border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-blue-500" />
                <span>กิจกรรมวันที่ {selectedDayDetail.dayNum} ({selectedDayDetail.dateStr})</span>
              </h3>
              <button onClick={() => setSelectedDayDetail(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {/* Daily Attending Absence Manager Section */}
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-xl border border-amber-200 dark:border-amber-900/40">
                <div className="text-xs font-semibold text-amber-900 dark:text-amber-200 mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <UserX className="w-4 h-4 text-amber-600" />
                    <span>การลาของอาจารย์ในวันนี้ (คลิกเพื่อเปิด/ปิดวันลา):</span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {attendingDoctors.map((doc) => {
                    const isAbsent = (attendingAbsences[selectedDayDetail.dateStr] || []).includes(doc);
                    return (
                      <button
                        key={doc}
                        type="button"
                        onClick={() => handleToggleAbsenceForDay(selectedDayDetail.dateStr, doc)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                          isAbsent
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-600 hover:border-amber-400'
                        }`}
                      >
                        {isAbsent ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3 text-emerald-500" />}
                        <span>{doc} {isAbsent ? '(ลา)' : ''}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Activities List */}
              <div>
                <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-2">กิจกรรมในวันนี้</h4>
                <div className="space-y-2">
                  {selectedDayDetail.activities.map((act, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-600 flex justify-between items-start">
                      <div>
                        <div className="font-semibold text-sm text-slate-800 dark:text-slate-100">{act.title}</div>
                        {act.time && <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">⏱️ {act.time}</div>}
                        {act.doc && <div className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-0.5">👨‍⚕️ {act.doc}</div>}
                        {act.location && <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">📍 {act.location}</div>}
                      </div>

                      {act.isCustom && (
                        <button
                          onClick={() => handleRemoveCustomActivity(selectedDayDetail.dateStr, act.id)}
                          className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                          title="ลบกิจกรรมนี้"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive OPD Attending Doctor Override */}
              {(() => {
                const dayOfWeek = new Date(selectedDayDetail.dateStr).getDay();
                if (dayOfWeek === 1 || dayOfWeek === 2) {
                  const key = dayOfWeek === 1 ? `${selectedDayDetail.dateStr}_mon_opd` : `${selectedDayDetail.dateStr}_tue_opd`;
                  const hasCustomOverride = !!customAttendingMap[key];

                  return (
                    <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase flex items-center gap-1.5">
                          <Edit3 className="w-3.5 h-3.5 text-blue-500" />
                          <span>เปลี่ยนชื่ออาจารย์ออกตรวจ OPD วันนี้</span>
                        </h4>
                        {hasCustomOverride && (
                          <button
                            onClick={() => handleResetOpdAttendingOverride(selectedDayDetail.dateStr, dayOfWeek)}
                            className="text-[11px] text-rose-600 hover:text-rose-700 font-medium flex items-center gap-1 cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>คืนค่าตารางปกติ</span>
                          </button>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">เลือกอาจารย์ประจำ</label>
                            <select
                              value={selectedOpdPreset}
                              onChange={(e) => {
                                const val = e.target.value;
                                setSelectedOpdPreset(val);
                                if (val !== 'CUSTOM') {
                                  setEditingOpdDoc(val);
                                }
                              }}
                              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-xs outline-none"
                            >
                              {attendingDoctors.map((doc) => (
                                <option key={doc} value={doc}>{doc}</option>
                              ))}
                              <option value="CUSTOM">+ ระบุชื่อเอง / พิมพ์ชื่ออาจารย์ท่านอื่น...</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[11px] text-slate-500 mb-1">ชื่อที่จะแสดงบนตาราง</label>
                            <input
                              type="text"
                              placeholder="ระบุชื่ออาจารย์..."
                              value={editingOpdDoc}
                              onChange={(e) => {
                                setEditingOpdDoc(e.target.value);
                                setSelectedOpdPreset('CUSTOM');
                              }}
                              className="w-full px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 text-xs outline-none bg-white dark:bg-slate-700"
                            />
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => handleSaveOpdAttendingOverride(selectedDayDetail.dateStr, dayOfWeek)}
                            className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs transition-colors"
                          >
                            บันทึกการเปลี่ยนอาจารย์ OPD วันนี้
                          </button>
                          {editingOpdDoc && !attendingDoctors.includes(editingOpdDoc) && (
                            <button
                              type="button"
                              onClick={() => handleAddAttendingDoctor(editingOpdDoc)}
                              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200 rounded-xl text-xs font-medium cursor-pointer"
                              title="บันทึกชื่อนี้เข้าในรายชื่ออาจารย์หลัก"
                            >
                              + บันทึกเข้าผู้จัดกลุ่ม
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}