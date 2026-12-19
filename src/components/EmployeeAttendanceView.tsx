import React, { useState, useMemo, useRef } from 'react';
import { 
  Users, 
  CalendarCheck, 
  Wallet, 
  CreditCard, 
  Plus, 
  Search, 
  Filter, 
  Printer, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  DollarSign, 
  UserCheck, 
  UserPlus, 
  Briefcase, 
  FileText, 
  Trash2, 
  Edit3, 
  ChevronRight, 
  ArrowDownRight, 
  ArrowUpRight,
  TrendingUp,
  Download,
  Calendar,
  Layers,
  HelpCircle,
  Truck,
  Check,
  LogIn,
  LogOut
} from 'lucide-react';
import { triggerHtmlPrint } from '../utils/printHelpers';
import { 
  Employee, 
  EmployeeRoleDef, 
  AttendanceRecord, 
  AttendanceStatus, 
  KasbonRecord, 
  PayrollRecord,
  Expense,
  StoreConfig
} from '../types';

interface EmployeeAttendanceViewProps {
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
  employeeRoles: EmployeeRoleDef[];
  setEmployeeRoles: React.Dispatch<React.SetStateAction<EmployeeRoleDef[]>>;
  attendanceRecords: AttendanceRecord[];
  setAttendanceRecords: React.Dispatch<React.SetStateAction<AttendanceRecord[]>>;
  kasbonRecords: KasbonRecord[];
  setKasbonRecords: React.Dispatch<React.SetStateAction<KasbonRecord[]>>;
  payrollRecords: PayrollRecord[];
  setPayrollRecords: React.Dispatch<React.SetStateAction<PayrollRecord[]>>;
  expenses: Expense[];
  setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
  config: StoreConfig;
}

export default function EmployeeAttendanceView({
  employees,
  setEmployees,
  employeeRoles,
  setEmployeeRoles,
  attendanceRecords,
  setAttendanceRecords,
  kasbonRecords,
  setKasbonRecords,
  payrollRecords,
  setPayrollRecords,
  expenses,
  setExpenses,
  config
}: EmployeeAttendanceViewProps) {
  // Navigation Sub-Tabs
  const [activeSubTab, setActiveSubTab] = useState<'attendance' | 'payroll' | 'kasbon' | 'roles_employees'>('attendance');

  // Attendance states
  const todayStr = (() => { const now = new Date(); return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10); })();
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [attendanceSearch, setAttendanceSearch] = useState<string>('');

  // Role & Employee states
  const [employeeSearch, setEmployeeSearch] = useState<string>('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState<boolean>(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

  // Role creation/edit modal
  const [isRoleModalOpen, setIsRoleModalOpen] = useState<boolean>(false);
  const [editingRole, setEditingRole] = useState<EmployeeRoleDef | null>(null);

  // Kasbon modal states
  const [isKasbonModalOpen, setIsKasbonModalOpen] = useState<boolean>(false);
  const [newKasbonEmployeeId, setNewKasbonEmployeeId] = useState<string>('');
  const [newKasbonAmount, setNewKasbonAmount] = useState<number>(100000);
  const [newKasbonReason, setNewKasbonReason] = useState<string>('');
  const [newKasbonDate, setNewKasbonDate] = useState<string>(todayStr);

  // Kasbon Repayment manual modal
  const [repayModalKasbon, setRepayModalKasbon] = useState<KasbonRecord | null>(null);
  const [repayAmount, setRepayAmount] = useState<number>(0);
  const [repayNotes, setRepayNotes] = useState<string>('');

  // Payroll states
  const [payrollEmployeeId, setPayrollEmployeeId] = useState<string>('');
  const [payrollPeriodStart, setPayrollPeriodStart] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().slice(0, 10);
  });
  const [payrollPeriodEnd, setPayrollPeriodEnd] = useState<string>(todayStr);
  const [payrollBonus, setPayrollBonus] = useState<number>(0);
  const [payrollOtherDeduction, setPayrollOtherDeduction] = useState<number>(0);
  const [payrollKasbonCut, setPayrollKasbonCut] = useState<number>(0);
  const [payrollPaymentMethod, setPayrollPaymentMethod] = useState<'Tunai' | 'Transfer'>('Tunai');
  const [payrollNotes, setPayrollNotes] = useState<string>('');
  const [activePrintSlip, setActivePrintSlip] = useState<PayrollRecord | null>(null);

  // Form helper: Rupiah formatter
  const formatRupiah = (val: number) => {
    return 'Rp ' + Number(val || 0).toLocaleString('id-ID');
  };

  // =========================================================================
  // 1. ABSENSI LOGIC
  // =========================================================================
  // Get attendance record for an employee on the selected date
  const getAttendanceForEmp = (empId: string, date: string): AttendanceRecord | undefined => {
    return attendanceRecords.find(r => r.employeeId === empId && r.date === date);
  };

  // Catat jam aktual dari waktu lokal perangkat toko.
  const handleAttendancePunch = (emp: Employee, action: 'in' | 'out') => {
    const now = new Date();
    const localNow = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    const punchDate = localNow.toISOString().slice(0, 10);
    const punchTime = localNow.toISOString().slice(11, 16);
    if (selectedDate !== punchDate) return;

    setAttendanceRecords(prev => {
      const existingIndex = prev.findIndex(r => r.employeeId === emp.id && r.date === punchDate);
      const existing = existingIndex >= 0 ? prev[existingIndex] : undefined;
      if (action === 'in' && existing?.checkInTime) return prev;
      if (action === 'out' && (!existing?.checkInTime || existing?.checkOutTime)) return prev;

      const nextRecord: AttendanceRecord = {
        id: existing?.id || `att_${Date.now()}_${emp.id}`,
        employeeId: emp.id,
        employeeName: emp.name,
        date: punchDate,
        status: 'Hadir',
        checkInTime: action === 'in' ? punchTime : existing?.checkInTime,
        checkOutTime: action === 'out' ? punchTime : existing?.checkOutTime,
        overtimeHours: existing?.overtimeHours || 0,
        notes: existing?.notes || ''
      };
      if (existingIndex >= 0) {
        return prev.map((record, index) => index === existingIndex ? nextRecord : record);
      }
      return [nextRecord, ...prev];
    });
  };

  const handleUpdateAttendanceStatus = (
    emp: Employee, 
    status: AttendanceStatus, 
    checkIn?: string, 
    checkOut?: string
  ) => {
    setAttendanceRecords(prev => {
      const existingIdx = prev.findIndex(r => r.employeeId === emp.id && r.date === selectedDate);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          status,
          checkInTime: status === 'Hadir' || status === 'Setengah Hari' ? (updated[existingIdx].checkInTime || checkIn) : undefined,
          checkOutTime: status === 'Hadir' || status === 'Setengah Hari' ? (updated[existingIdx].checkOutTime || checkOut) : undefined
        };
        return updated;
      } else {
        const newRecord: AttendanceRecord = {
          id: `att_${Date.now()}_${emp.id}`,
          employeeId: emp.id,
          employeeName: emp.name,
          date: selectedDate,
          status,
          checkInTime: status === 'Hadir' || status === 'Setengah Hari' ? checkIn : undefined,
          checkOutTime: status === 'Hadir' || status === 'Setengah Hari' ? checkOut : undefined,
          overtimeHours: 0,
          notes: ''
        };
        return [newRecord, ...prev];
      }
    });
  };

  const handleUpdateOvertime = (empId: string, hours: number) => {
    setAttendanceRecords(prev => {
      const existingIdx = prev.findIndex(r => r.employeeId === empId && r.date === selectedDate);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          overtimeHours: Math.max(0, hours)
        };
        return updated;
      }
      return prev;
    });
  };

  const handleUpdateAttendanceNotes = (empId: string, notes: string) => {
    setAttendanceRecords(prev => {
      const existingIdx = prev.findIndex(r => r.employeeId === empId && r.date === selectedDate);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          notes
        };
        return updated;
      }
      return prev;
    });
  };

  const handleMarkAllPresent = () => {
    const activeEmps = employees.filter(e => e.status === 'Aktif');
    setAttendanceRecords(prev => {
      const remaining = prev.filter(r => r.date !== selectedDate);
      const newBatch: AttendanceRecord[] = activeEmps.map(emp => {
        const existing = prev.find(r => r.employeeId === emp.id && r.date === selectedDate);
        return {
          id: existing ? existing.id : `att_${Date.now()}_${emp.id}`,
          employeeId: emp.id,
          employeeName: emp.name,
          date: selectedDate,
          status: 'Hadir',
          checkInTime: existing?.checkInTime,
          checkOutTime: existing?.checkOutTime,
          overtimeHours: existing?.overtimeHours || 0,
          notes: existing?.notes || ''
        };
      });
      return [...newBatch, ...remaining];
    });
  };

  // Calculate daily attendance stats for selectedDate
  const dailyAttendanceStats = useMemo(() => {
    const activeEmps = employees.filter(e => e.status === 'Aktif');
    const records = attendanceRecords.filter(r => r.date === selectedDate);
    const hadir = records.filter(r => r.status === 'Hadir').length;
    const setengah = records.filter(r => r.status === 'Setengah Hari').length;
    const izin = records.filter(r => r.status === 'Izin').length;
    const sakit = records.filter(r => r.status === 'Sakit').length;
    const alpa = records.filter(r => r.status === 'Alpa').length;
    const belumAbsen = activeEmps.length - records.length;

    return { total: activeEmps.length, hadir, setengah, izin, sakit, alpa, belumAbsen: Math.max(0, belumAbsen) };
  }, [employees, attendanceRecords, selectedDate]);

  // =========================================================================
  // 2. KAS BON LOGIC
  // =========================================================================
  // Total outstanding kasbon balance for an employee
  const getEmployeeKasbonBalance = (empId: string): number => {
    return kasbonRecords
      .filter(k => k.employeeId === empId && k.status === 'Belum Lunas')
      .reduce((sum, k) => sum + (k.amount - k.paidAmount), 0);
  };

  const handleCreateKasbon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKasbonEmployeeId) {
      alert('Pilih karyawan terlebih dahulu!');
      return;
    }
    if (newKasbonAmount <= 0) {
      alert('Nominal kas bon harus lebih dari Rp 0!');
      return;
    }

    const emp = employees.find(e => e.id === newKasbonEmployeeId);
    if (!emp) return;

    const newRecord: KasbonRecord = {
      id: `kb_${Date.now()}`,
      employeeId: emp.id,
      employeeName: emp.name,
      date: newKasbonDate,
      amount: newKasbonAmount,
      paidAmount: 0,
      status: 'Belum Lunas',
      reason: newKasbonReason || 'Kebutuhan mendesak karyawan',
      payments: []
    };

    setKasbonRecords(prev => [newRecord, ...prev]);
    setIsKasbonModalOpen(false);
    setNewKasbonReason('');
    alert(`Kas bon sebesar ${formatRupiah(newKasbonAmount)} untuk ${emp.name} berhasil dicatat.`);
  };

  const handleRepayKasbon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayModalKasbon) return;
    if (repayAmount <= 0) {
      alert('Nominal cicilan harus lebih dari Rp 0!');
      return;
    }

    const remaining = repayModalKasbon.amount - repayModalKasbon.paidAmount;
    const payVal = Math.min(repayAmount, remaining);

    setKasbonRecords(prev => prev.map(k => {
      if (k.id === repayModalKasbon.id) {
        const newPaid = k.paidAmount + payVal;
        const newStatus = newPaid >= k.amount ? 'Lunas' : 'Belum Lunas';
        return {
          ...k,
          paidAmount: newPaid,
          status: newStatus,
          payments: [
            ...k.payments,
            {
              id: `kbp_${Date.now()}`,
              date: todayStr,
              amount: payVal,
              notes: repayNotes || 'Pembayaran cicilan tunai'
            }
          ]
        };
      }
      return k;
    }));

    setRepayModalKasbon(null);
    setRepayAmount(0);
    setRepayNotes('');
    alert(`Cicilan kas bon sebesar ${formatRupiah(payVal)} berhasil dicatat.`);
  };

  // =========================================================================
  // 3. PENGGAJIAN / PAYROLL CALCULATION LOGIC
  // =========================================================================
  const selectedPayrollEmployee = useMemo(() => {
    return employees.find(e => e.id === payrollEmployeeId) || null;
  }, [employees, payrollEmployeeId]);

  // Aggregate attendance for selected employee in period
  const employeePeriodAttendance = useMemo(() => {
    if (!payrollEmployeeId) return null;
    const recs = attendanceRecords.filter(r => 
      r.employeeId === payrollEmployeeId && 
      r.date >= payrollPeriodStart && 
      r.date <= payrollPeriodEnd
    );

    const presentDays = recs.filter(r => r.status === 'Hadir').length;
    const halfDays = recs.filter(r => r.status === 'Setengah Hari').length;
    const sickDays = recs.filter(r => r.status === 'Sakit').length;
    const permissionDays = recs.filter(r => r.status === 'Izin').length;
    const absentDays = recs.filter(r => r.status === 'Alpa').length;
    const overtimeHours = recs.reduce((sum, r) => sum + (r.overtimeHours || 0), 0);

    return {
      totalRecords: recs.length,
      presentDays,
      halfDays,
      sickDays,
      permissionDays,
      absentDays,
      overtimeHours
    };
  }, [payrollEmployeeId, payrollPeriodStart, payrollPeriodEnd, attendanceRecords]);

  // Compute calculated values
  const payrollCalculation = useMemo(() => {
    if (!selectedPayrollEmployee || !employeePeriodAttendance) {
      return {
        baseWage: 0,
        allowanceTotal: 0,
        overtimeTotal: 0,
        totalGross: 0,
        netSalary: 0,
        maxKasbonCut: 0
      };
    }

    const { presentDays, halfDays, overtimeHours } = employeePeriodAttendance;
    const effectiveDays = presentDays + (halfDays * 0.5);

    let baseWage = 0;
    if (selectedPayrollEmployee.wageType === 'Harian') {
      baseWage = effectiveDays * (selectedPayrollEmployee.dailyWage || 0);
    } else {
      // Bulanan (pro-rata if needed, standard full or daily fraction)
      baseWage = selectedPayrollEmployee.monthlyWage || 0;
    }

    const allowanceTotal = effectiveDays * (selectedPayrollEmployee.dailyAllowance || 0);
    const overtimeTotal = overtimeHours * (selectedPayrollEmployee.overtimeRatePerHour || 0);
    const totalGross = baseWage + allowanceTotal + overtimeTotal + (Number(payrollBonus) || 0);

    const activeKasbonBal = getEmployeeKasbonBalance(selectedPayrollEmployee.id);
    const effectiveKasbonCut = Math.min(Number(payrollKasbonCut) || 0, activeKasbonBal, totalGross);
    const effectiveOtherCut = Math.min(Number(payrollOtherDeduction) || 0, totalGross - effectiveKasbonCut);

    const netSalary = Math.max(0, totalGross - effectiveKasbonCut - effectiveOtherCut);

    return {
      baseWage,
      allowanceTotal,
      overtimeTotal,
      totalGross,
      netSalary,
      maxKasbonCut: activeKasbonBal
    };
  }, [selectedPayrollEmployee, employeePeriodAttendance, payrollBonus, payrollKasbonCut, payrollOtherDeduction, kasbonRecords]);

  const handleGeneratePayroll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPayrollEmployee || !employeePeriodAttendance) {
      alert('Pilih karyawan dan pastikan periode tanggal valid!');
      return;
    }

    const payrollNum = `SLIP-${payrollPeriodEnd.replace(/-/g, '')}-${Date.now().toString().slice(-3)}`;
    const kasbonCut = Math.min(payrollKasbonCut, payrollCalculation.maxKasbonCut);

    const newPayroll: PayrollRecord = {
      id: `pay_${Date.now()}`,
      payrollNumber: payrollNum,
      employeeId: selectedPayrollEmployee.id,
      employeeName: selectedPayrollEmployee.name,
      employeeRole: selectedPayrollEmployee.role,
      periodStart: payrollPeriodStart,
      periodEnd: payrollPeriodEnd,
      paymentDate: todayStr,
      presentDays: employeePeriodAttendance.presentDays,
      halfDays: employeePeriodAttendance.halfDays,
      sickDays: employeePeriodAttendance.sickDays,
      permissionDays: employeePeriodAttendance.permissionDays,
      absentDays: employeePeriodAttendance.absentDays,
      overtimeHours: employeePeriodAttendance.overtimeHours,
      baseWage: payrollCalculation.baseWage,
      allowanceTotal: payrollCalculation.allowanceTotal,
      overtimeTotal: payrollCalculation.overtimeTotal,
      bonus: Number(payrollBonus) || 0,
      kasbonDeduction: kasbonCut,
      otherDeduction: Number(payrollOtherDeduction) || 0,
      netSalary: payrollCalculation.netSalary,
      paymentMethod: payrollPaymentMethod,
      status: 'Lunas',
      notes: payrollNotes || `Penggajian periode ${payrollPeriodStart} s/d ${payrollPeriodEnd}`
    };

    // Auto deduct employee kasbon
    if (kasbonCut > 0) {
      let remainingCut = kasbonCut;
      setKasbonRecords(prev => prev.map(k => {
        if (k.employeeId === selectedPayrollEmployee.id && k.status === 'Belum Lunas' && remainingCut > 0) {
          const sisa = k.amount - k.paidAmount;
          const toPay = Math.min(sisa, remainingCut);
          remainingCut -= toPay;
          const newPaid = k.paidAmount + toPay;
          return {
            ...k,
            paidAmount: newPaid,
            status: newPaid >= k.amount ? 'Lunas' : 'Belum Lunas',
            payments: [
              ...k.payments,
              {
                id: `kbp_${Date.now()}_${k.id}`,
                date: todayStr,
                amount: toPay,
                payrollId: newPayroll.id,
                notes: `Dipotong otomatis dari Slip ${payrollNum}`
              }
            ]
          };
        }
        return k;
      }));
    }

    // Auto record as Store Expense
    const confirmExpense = window.confirm(
      `Slip gaji ${payrollNum} berhasil dibuat!\nApakah Anda ingin mencatat gaji bersih senilai ${formatRupiah(payrollCalculation.netSalary)} ini ke Pengeluaran Toko TB. ERINA?`
    );

    if (confirmExpense) {
      const newExp: Expense = {
        id: `exp_${Date.now()}`,
        date: todayStr,
        category: 'Gaji Karyawan',
        amount: payrollCalculation.netSalary,
        notes: `Gaji ${selectedPayrollEmployee.name} (${selectedPayrollEmployee.role}) - Periode ${payrollPeriodStart} s/d ${payrollPeriodEnd}`
      };
      setExpenses(prev => [newExp, ...prev]);
    }

    setPayrollRecords(prev => [newPayroll, ...prev]);
    setActivePrintSlip(newPayroll);
    setPayrollBonus(0);
    setPayrollOtherDeduction(0);
    setPayrollKasbonCut(0);
    setPayrollNotes('');
  };

  // =========================================================================
  // 4. ROLE & EMPLOYEE MANAGEMENT
  // =========================================================================
  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;
    if (!editingEmployee.name.trim()) {
      alert('Nama karyawan tidak boleh kosong!');
      return;
    }

    setEmployees(prev => {
      const exists = prev.find(e => e.id === editingEmployee.id);
      if (exists) {
        return prev.map(e => e.id === editingEmployee.id ? editingEmployee : e);
      } else {
        return [...prev, editingEmployee];
      }
    });

    setIsEmployeeModalOpen(false);
    setEditingEmployee(null);
  };

  const handleSaveRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole) return;
    if (!editingRole.name.trim()) {
      alert('Nama jenis karyawan tidak boleh kosong!');
      return;
    }

    setEmployeeRoles(prev => {
      const exists = prev.find(r => r.id === editingRole.id);
      if (exists) {
        return prev.map(r => r.id === editingRole.id ? editingRole : r);
      } else {
        return [...prev, editingRole];
      }
    });

    setIsRoleModalOpen(false);
    setEditingRole(null);
  };

  const handleDeleteEmployee = (id: string, name: string) => {
    if (window.confirm(`Yakin ingin menghapus data karyawan ${name}? Data histori absensi akan tetap tersimpan.`)) {
      setEmployees(prev => prev.filter(e => e.id !== id));
    }
  };

  const handleDeleteRole = (id: string, name: string) => {
    if (window.confirm(`Hapus jenis karyawan "${name}"?`)) {
      setEmployeeRoles(prev => prev.filter(r => r.id !== id));
    }
  };

  // Export rekap absensi harian ke PDF melalui dialog cetak Android/Chrome.
  const handlePrintAttendanceRecap = () => {
    const safe = (value: unknown) => String(value ?? '').replace(/[&<>"]/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
    }[char] || char));
    const rows = employees.filter((emp) => emp.status === 'Aktif').map((emp) => {
      const record = getAttendanceForEmp(emp.id, selectedDate);
      return `<tr><td>${safe(emp.name)}</td><td>${safe(emp.role)}</td>
        <td>${safe(record?.status || 'Belum Absen')}</td>
        <td>${safe(record?.checkInTime || '-')}</td><td>${safe(record?.checkOutTime || '-')}</td>
        <td>${Number(record?.overtimeHours || 0).toFixed(1)}</td><td>${safe(record?.notes || '-')}</td></tr>`;
    }).join('');
    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8">
      <title>Rekap_Absensi_${selectedDate}</title><style>
      @page{size:A4 landscape;margin:12mm}body{font:11px Arial,sans-serif;color:#172033}
      header{text-align:center;border-bottom:2px solid #1e293b;padding-bottom:10px}
      h1{font-size:20px;margin:0}h2{font-size:15px;margin:8px 0}
      .stats{display:flex;gap:18px;justify-content:center;margin:14px 0;font-weight:bold}
      table{width:100%;border-collapse:collapse;margin-top:12px}
      th,td{border:1px solid #cbd5e1;padding:7px;text-align:left}
      th{background:#f1f5f9}.muted{color:#64748b}
      .sign{display:flex;justify-content:space-between;margin-top:36px;text-align:center}
      .sign div{width:220px}.line{height:55px;border-bottom:1px solid #334155}
      </style></head><body><header><h1>${safe(config.name || 'TB. ERINA')}</h1>
      <div>${safe(config.address || '')} · ${safe(config.phone || '')}</div>
      <h2>REKAP ABSENSI KARYAWAN</h2><b>Tanggal: ${safe(selectedDate)}</b>
      <div class="muted">Dicetak ${new Date().toLocaleString('id-ID')}</div></header>
      <div class="stats"><span>Total: ${dailyAttendanceStats.total}</span>
      <span>Hadir: ${dailyAttendanceStats.hadir}</span>
      <span>Setengah Hari: ${dailyAttendanceStats.setengah}</span>
      <span>Izin: ${dailyAttendanceStats.izin}</span>
      <span>Sakit: ${dailyAttendanceStats.sakit}</span>
      <span>Alpa: ${dailyAttendanceStats.alpa}</span>
      <span>Belum Absen: ${dailyAttendanceStats.belumAbsen}</span></div>
      <table><thead><tr><th>Nama Karyawan</th><th>Jabatan</th><th>Status</th>
      <th>Jam Masuk</th><th>Jam Pulang</th><th>Lembur (jam)</th><th>Catatan</th></tr></thead>
      <tbody>${rows}</tbody></table>
      <div class="sign"><div>Disusun oleh<div class="line"></div>Admin</div>
      <div>Disetujui oleh<div class="line"></div>Pemilik TB. ERINA</div></div>
      </body></html>`;
    triggerHtmlPrint(html, `Rekap_Absensi_${selectedDate}`);
  };

  // Print slip helper
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-orange-100 text-orange-600 rounded-xl">
              <Users className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl font-black text-slate-900 font-sans tracking-tight">Manajemen Karyawan & Absensi</h1>
              <p className="text-xs text-slate-500 font-medium">Sistem absensi harian, kas bon kerja, dan perhitungan gaji terintegrasi TB. ERINA</p>
            </div>
          </div>
        </div>

        {/* Sub-tab Pill Selectors */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl border border-slate-200/60 text-xs font-bold font-sans">
          <button
            id="tab-sub-attendance"
            onClick={() => setActiveSubTab('attendance')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              activeSubTab === 'attendance'
                ? 'bg-white text-slate-900 shadow-xs text-orange-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarCheck className="w-4 h-4" /> Absen Kerja
          </button>
          <button
            id="tab-sub-payroll"
            onClick={() => setActiveSubTab('payroll')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              activeSubTab === 'payroll'
                ? 'bg-white text-slate-900 shadow-xs text-orange-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wallet className="w-4 h-4" /> Penggajian & Slip
          </button>
          <button
            id="tab-sub-kasbon"
            onClick={() => setActiveSubTab('kasbon')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              activeSubTab === 'kasbon'
                ? 'bg-white text-slate-900 shadow-xs text-orange-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CreditCard className="w-4 h-4" /> Kas Bon Kerja
          </button>
          <button
            id="tab-sub-roles-employees"
            onClick={() => setActiveSubTab('roles_employees')}
            className={`px-3.5 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              activeSubTab === 'roles_employees'
                ? 'bg-white text-slate-900 shadow-xs text-orange-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4" /> Jenis & Data Karyawan
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. SUB-TAB: ABSENSI KERJA */}
      {/* ========================================================================= */}
      {activeSubTab === 'attendance' && (
        <div className="space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Total Karyawan</div>
              <div className="text-2xl font-black text-slate-900 mt-1">{dailyAttendanceStats.total}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">Status Aktif</div>
            </div>
            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200/60 shadow-xs">
              <div className="text-[11px] text-emerald-700 font-bold uppercase tracking-wider">Hadir Hari Ini</div>
              <div className="text-2xl font-black text-emerald-800 mt-1">{dailyAttendanceStats.hadir}</div>
              <div className="text-[10px] text-emerald-600 mt-0.5">Bekerja penuh</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200/60 shadow-xs">
              <div className="text-[11px] text-purple-700 font-bold uppercase tracking-wider">Setengah Hari</div>
              <div className="text-2xl font-black text-purple-800 mt-1">{dailyAttendanceStats.setengah}</div>
              <div className="text-[10px] text-purple-600 mt-0.5">Shift 1/2 hari</div>
            </div>
            <div className="bg-blue-50 p-4 rounded-2xl border border-blue-200/60 shadow-xs">
              <div className="text-[11px] text-blue-700 font-bold uppercase tracking-wider">Izin</div>
              <div className="text-2xl font-black text-blue-800 mt-1">{dailyAttendanceStats.izin}</div>
              <div className="text-[10px] text-blue-600 mt-0.5">Dengan pemberitahuan</div>
            </div>
            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200/60 shadow-xs">
              <div className="text-[11px] text-amber-700 font-bold uppercase tracking-wider">Sakit</div>
              <div className="text-2xl font-black text-amber-800 mt-1">{dailyAttendanceStats.sakit}</div>
              <div className="text-[10px] text-amber-600 mt-0.5">Keterangan sakit</div>
            </div>
            <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200/60 shadow-xs">
              <div className="text-[11px] text-rose-700 font-bold uppercase tracking-wider">Alpa / Belum</div>
              <div className="text-2xl font-black text-rose-800 mt-1">{dailyAttendanceStats.alpa + dailyAttendanceStats.belumAbsen}</div>
              <div className="text-[10px] text-rose-600 mt-0.5">Tanpa kabar / antrean</div>
            </div>
          </div>

          {/* Controls: Date Picker, Search & Mark All Present */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-500" />
                <span className="text-xs font-bold text-slate-700">Tanggal Absen:</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari nama karyawan..."
                  value={attendanceSearch}
                  onChange={(e) => setAttendanceSearch(e.target.value)}
                  className="pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-500 w-48 sm:w-60"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrintAttendanceRecap}
                className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Download className="w-4 h-4" /> Rekap PDF
              </button>
              <button
                type="button"
                onClick={handleMarkAllPresent}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Check className="w-4 h-4" /> Tandai Semua Hadir
              </button>
            </div>
          </div>

          {/* Attendance List Cards / Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between">
              <h3 className="font-sans font-bold text-sm text-slate-900">
                Daftar Absensi ({selectedDate})
              </h3>
              <span className="text-xs text-slate-500">
                Pilih status kehadiran atau masukkan jam lembur langsung
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {employees
                .filter(e => e.status === 'Aktif')
                .filter(e => e.name.toLowerCase().includes(attendanceSearch.toLowerCase()) || e.role.toLowerCase().includes(attendanceSearch.toLowerCase()))
                .map((emp) => {
                  const record = getAttendanceForEmp(emp.id, selectedDate);
                  const currentStatus = record?.status;

                  return (
                    <div key={emp.id} className="p-4 hover:bg-slate-50/50 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Left: Employee Info */}
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <div className="w-10 h-10 rounded-full bg-slate-900 text-orange-400 font-black text-sm flex items-center justify-center shrink-0">
                          {emp.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-slate-900 flex items-center gap-2">
                            {emp.name}
                            <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-semibold">
                              {emp.wageType}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 font-medium">{emp.role}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Tarif: {formatRupiah(emp.wageType === 'Harian' ? emp.dailyWage : emp.monthlyWage)}/{emp.wageType === 'Harian' ? 'hari' : 'bln'} • Uang Makan: {formatRupiah(emp.dailyAllowance)}/hr
                          </div>
                        </div>
                      </div>

                      {/* Middle: Status Buttons */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateAttendanceStatus(emp, 'Hadir')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            currentStatus === 'Hadir'
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Hadir
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateAttendanceStatus(emp, 'Setengah Hari')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            currentStatus === 'Setengah Hari'
                              ? 'bg-purple-600 text-white shadow-xs'
                              : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                          }`}
                        >
                          1/2 Hari
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateAttendanceStatus(emp, 'Izin')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            currentStatus === 'Izin'
                              ? 'bg-blue-600 text-white shadow-xs'
                              : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                          }`}
                        >
                          Izin
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateAttendanceStatus(emp, 'Sakit')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            currentStatus === 'Sakit'
                              ? 'bg-amber-600 text-white shadow-xs'
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          }`}
                        >
                          Sakit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateAttendanceStatus(emp, 'Alpa')}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 ${
                            currentStatus === 'Alpa'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" /> Alpa
                        </button>
                        
                        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
                          <button type="button" disabled={selectedDate !== todayStr || !!record?.checkInTime}
                            onClick={() => handleAttendancePunch(emp, 'in')}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 bg-emerald-600 text-white hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
                            title={record?.checkInTime ? `Sudah masuk pukul ${record.checkInTime}` : 'Catat jam masuk sekarang'}>
                            <LogIn className="w-3.5 h-3.5" /> Masuk {record?.checkInTime || ''}
                          </button>
                          <button type="button" disabled={selectedDate !== todayStr || !record?.checkInTime || !!record?.checkOutTime}
                            onClick={() => handleAttendancePunch(emp, 'out')}
                            className="px-3 py-1.5 rounded-lg text-[11px] font-extrabold flex items-center gap-1.5 bg-slate-800 text-white hover:bg-slate-900 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors"
                            title={record?.checkOutTime ? `Sudah pulang pukul ${record.checkOutTime}` : 'Catat jam pulang sekarang'}>
                            <LogOut className="w-3.5 h-3.5" /> Pulang {record?.checkOutTime || ''}
                          </button>
                        </div>
                      </div>

                      {/* Right: Overtime & Notes */}
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-xl">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          <span className="text-[11px] font-bold text-slate-600">Lembur:</span>
                          <input
                            type="number"
                            min="0"
                            max="12"
                            value={record?.overtimeHours || 0}
                            onChange={(e) => handleUpdateOvertime(emp.id, Number(e.target.value))}
                            className="w-12 px-1 py-0.5 bg-white border border-slate-200 rounded text-center text-xs font-bold text-slate-800"
                          />
                          <span className="text-[11px] text-slate-500 font-semibold">jam</span>
                        </div>

                        <input
                          type="text"
                          placeholder="Catatan / keterangan..."
                          value={record?.notes || ''}
                          onChange={(e) => handleUpdateAttendanceNotes(emp.id, e.target.value)}
                          className="px-2.5 py-1 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-orange-500 w-44 sm:w-56"
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. SUB-TAB: PENGGAJIAN & SLIP GAJI */}
      {/* ========================================================================= */}
      {activeSubTab === 'payroll' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Col: Salary Calculator Form */}
            <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-sans font-bold text-base text-slate-900">Hitung & Buat Slip Gaji</h3>
                  <p className="text-xs text-slate-500">Pilih karyawan dan periode absensi kerja</p>
                </div>
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center font-bold">
                  <Wallet className="w-4 h-4" />
                </div>
              </div>

              <form onSubmit={handleGeneratePayroll} className="space-y-4 text-xs font-sans">
                {/* Employee Select */}
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Pilih Karyawan</label>
                  <select
                    value={payrollEmployeeId}
                    onChange={(e) => {
                      setPayrollEmployeeId(e.target.value);
                      const emp = employees.find(emp => emp.id === e.target.value);
                      if (emp) {
                        const bal = getEmployeeKasbonBalance(emp.id);
                        setPayrollKasbonCut(bal > 0 ? Math.min(bal, 200000) : 0);
                      }
                    }}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  >
                    <option value="">-- Pilih Karyawan --</option>
                    {employees.filter(e => e.status === 'Aktif').map(e => (
                      <option key={e.id} value={e.id}>
                        {e.name} ({e.role}) - {e.wageType}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Period Select */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Periode Awal</label>
                    <input
                      type="date"
                      value={payrollPeriodStart}
                      onChange={(e) => setPayrollPeriodStart(e.target.value)}
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Periode Akhir</label>
                    <input
                      type="date"
                      value={payrollPeriodEnd}
                      onChange={(e) => setPayrollPeriodEnd(e.target.value)}
                      required
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>

                {/* Automated Attendance Summary */}
                {selectedPayrollEmployee && employeePeriodAttendance && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 space-y-2">
                    <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider flex justify-between">
                      <span>Rekap Kehadiran Terhitung:</span>
                      <span className="text-orange-600 font-bold">{selectedPayrollEmployee.wageType}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
                      <div className="p-1.5 bg-emerald-100/70 text-emerald-800 rounded-lg font-bold">
                        Hadir: {employeePeriodAttendance.presentDays} hr
                      </div>
                      <div className="p-1.5 bg-purple-100/70 text-purple-800 rounded-lg font-bold">
                        1/2 Hr: {employeePeriodAttendance.halfDays} hr
                      </div>
                      <div className="p-1.5 bg-blue-100/70 text-blue-800 rounded-lg font-bold">
                        Izin/Sakit: {employeePeriodAttendance.permissionDays + employeePeriodAttendance.sickDays} hr
                      </div>
                      <div className="p-1.5 bg-amber-100/70 text-amber-800 rounded-lg font-bold">
                        Lembur: {employeePeriodAttendance.overtimeHours} jam
                      </div>
                    </div>
                  </div>
                )}

                {/* Additions & Deductions */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Bonus / Insentif</label>
                    <input
                      type="number"
                      min="0"
                      step="5000"
                      value={payrollBonus}
                      onChange={(e) => setPayrollBonus(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Potongan Lainnya</label>
                    <input
                      type="number"
                      min="0"
                      step="5000"
                      value={payrollOtherDeduction}
                      onChange={(e) => setPayrollOtherDeduction(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                    />
                  </div>
                </div>

                {/* Potongan Kasbon */}
                {selectedPayrollEmployee && (
                  <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/60 space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-amber-900">Sisa Kas Bon Aktif:</span>
                      <span className="font-mono font-bold text-amber-800">
                        {formatRupiah(payrollCalculation.maxKasbonCut)}
                      </span>
                    </div>
                    {payrollCalculation.maxKasbonCut > 0 ? (
                      <div className="pt-1">
                        <label className="block text-[11px] text-amber-800 font-semibold mb-1">
                          Nominal Potong Kas Bon dari Gaji:
                        </label>
                        <input
                          type="number"
                          min="0"
                          max={payrollCalculation.maxKasbonCut}
                          step="10000"
                          value={payrollKasbonCut}
                          onChange={(e) => setPayrollKasbonCut(Number(e.target.value))}
                          className="w-full px-3 py-1.5 border border-amber-300 rounded-xl font-semibold text-slate-800 bg-white"
                        />
                      </div>
                    ) : (
                      <div className="text-[11px] text-amber-700 italic">Karyawan tidak memiliki pinjaman kas bon.</div>
                    )}
                  </div>
                )}

                {/* Payment method & Notes */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Metode Bayar</label>
                    <select
                      value={payrollPaymentMethod}
                      onChange={(e) => setPayrollPaymentMethod(e.target.value as any)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                    >
                      <option value="Tunai">Tunai (Cash)</option>
                      <option value="Transfer">Transfer Bank</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-600 font-bold mb-1">Keterangan Slip</label>
                    <input
                      type="text"
                      placeholder="Misal: Gaji Minggu I Sep"
                      value={payrollNotes}
                      onChange={(e) => setPayrollNotes(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 bg-slate-50"
                    />
                  </div>
                </div>

                {/* Net Salary Preview & Submit */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-500 font-bold uppercase">Gaji Bersih Diterima:</div>
                    <div className="text-xl font-black text-emerald-700 font-mono">
                      {formatRupiah(payrollCalculation.netSalary)}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={!selectedPayrollEmployee}
                    className="px-5 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    <Printer className="w-4 h-4" /> Terbitkan & Cetak
                  </button>
                </div>
              </form>
            </div>

            {/* Right Col: Payroll History & Records */}
            <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-sans font-bold text-base text-slate-900">Riwayat Slip Gaji Diterbitkan</h3>
                  <p className="text-xs text-slate-500">Arsip slip gaji karyawan TB. ERINA yang sudah dibayarkan</p>
                </div>
                <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-xl">
                  {payrollRecords.length} Slip
                </span>
              </div>

              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {payrollRecords.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    Belum ada riwayat slip gaji yang diterbitkan.
                  </div>
                ) : (
                  payrollRecords.map(pay => (
                    <div key={pay.id} className="p-4 rounded-xl border border-slate-200/70 hover:border-orange-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-700">{pay.payrollNumber}</span>
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-md">
                            {pay.status} ({pay.paymentMethod})
                          </span>
                        </div>
                        <div className="font-bold text-sm text-slate-900 mt-1">{pay.employeeName}</div>
                        <div className="text-xs text-slate-500">
                          {pay.employeeRole} • Periode: {pay.periodStart} s/d {pay.periodEnd}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-1 flex gap-3">
                          <span>Hadir: {pay.presentDays} hr</span>
                          {pay.overtimeHours > 0 && <span>Lembur: {pay.overtimeHours} jam</span>}
                          {pay.kasbonDeduction > 0 && <span className="text-amber-700 font-semibold">Potong Kasbon: {formatRupiah(pay.kasbonDeduction)}</span>}
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-2">
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">Gaji Bersih</span>
                          <span className="font-mono font-black text-base text-emerald-700">
                            {formatRupiah(pay.netSalary)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActivePrintSlip(pay)}
                          className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl text-xs flex items-center gap-1 transition-colors"
                        >
                          <Printer className="w-3.5 h-3.5 text-orange-600" /> Cetak Slip
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. SUB-TAB: KAS BON KERJA */}
      {/* ========================================================================= */}
      {activeSubTab === 'kasbon' && (
        <div className="space-y-6">
          {/* Metrics for Kas Bon */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Kas Bon Aktif</span>
                <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
                  <CreditCard className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-amber-900 mt-2 font-mono">
                {formatRupiah(
                  kasbonRecords
                    .filter(k => k.status === 'Belum Lunas')
                    .reduce((sum, k) => sum + (k.amount - k.paidAmount), 0)
                )}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Sisa pinjaman belum terbayar</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Sudah Terpotong / Dicicil</span>
                <span className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-black text-emerald-800 mt-2 font-mono">
                {formatRupiah(
                  kasbonRecords.reduce((sum, k) => sum + k.paidAmount, 0)
                )}
              </div>
              <div className="text-[11px] text-slate-500 mt-1">Telah dipotong saat gajian / bayar cash</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi Kas Bon</div>
                <div className="text-sm font-bold text-slate-900 mt-1">Pengajuan Kas Bon Karyawan</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNewKasbonEmployeeId(employees[0]?.id || '');
                  setNewKasbonAmount(100000);
                  setNewKasbonReason('');
                  setIsKasbonModalOpen(true);
                }}
                className="mt-3 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" /> + Catat Kas Bon Baru
              </button>
            </div>
          </div>

          {/* Kasbon Records Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-4 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between">
              <h3 className="font-sans font-bold text-sm text-slate-900">Daftar Pinjaman Kas Bon Karyawan</h3>
              <span className="text-xs text-slate-500">Otomatis dapat dipotong saat perhitungan slip gaji</span>
            </div>

            <div className="divide-y divide-slate-100">
              {kasbonRecords.length === 0 ? (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Tidak ada data kas bon tercatat.
                </div>
              ) : (
                kasbonRecords.map(k => {
                  const sisa = k.amount - k.paidAmount;
                  const isLunas = k.status === 'Lunas';

                  return (
                    <div key={k.id} className="p-4 hover:bg-slate-50/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isLunas ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {k.status}
                          </span>
                          <span className="text-xs text-slate-400 font-medium">Tanggal: {k.date}</span>
                        </div>
                        <h4 className="font-bold text-sm text-slate-900 mt-1">{k.employeeName}</h4>
                        <p className="text-xs text-slate-600 mt-0.5">Keperluan: {k.reason}</p>
                        
                        {k.payments.length > 0 && (
                          <div className="mt-2 space-y-1">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Riwayat Cicilan / Pemotongan:</span>
                            {k.payments.map((p, pIdx) => (
                              <div key={p.id || pIdx} className="text-[11px] text-slate-600 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                <span>{p.date}: {formatRupiah(p.amount)} ({p.notes})</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-xs text-slate-400 font-semibold">Total Pinjaman: {formatRupiah(k.amount)}</div>
                          <div className="text-xs text-emerald-600 font-semibold">Terbayar: {formatRupiah(k.paidAmount)}</div>
                          <div className="text-sm font-black text-amber-900 font-mono mt-0.5">
                            Sisa: {formatRupiah(sisa)}
                          </div>
                        </div>

                        {!isLunas && (
                          <button
                            type="button"
                            onClick={() => {
                              setRepayModalKasbon(k);
                              setRepayAmount(sisa);
                              setRepayNotes('');
                            }}
                            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors shadow-xs"
                          >
                            Cicil / Bayar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. SUB-TAB: JENIS KARYAWAN & MASTER DATA */}
      {/* ========================================================================= */}
      {activeSubTab === 'roles_employees' && (
        <div className="space-y-8">
          {/* Section 1: Daftar Jenis Karyawan (Roles) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-sans font-bold text-base text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-orange-600" /> Daftar Jenis Karyawan
                </h3>
                <p className="text-xs text-slate-500">
                  Klasifikasi jenis jabatan kerja di toko bahan bangunan dengan tarif standar gaji harian/bulanan
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingRole({
                    id: `role_${Date.now()}`,
                    name: '',
                    description: '',
                    defaultWageType: 'Harian',
                    standardDailyWage: 95000,
                    standardMonthlyWage: 2500000,
                    standardDailyAllowance: 25000,
                    standardOvertimeRate: 15000
                  });
                  setIsRoleModalOpen(true);
                }}
                className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <Plus className="w-4 h-4" /> Tambah Jenis Karyawan
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {employeeRoles.map(role => {
                const countAssigned = employees.filter(e => e.role === role.name).length;

                return (
                  <div key={role.id} className="p-4 rounded-xl border border-slate-200/70 bg-slate-50/50 hover:bg-white hover:border-orange-300 transition-all flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-sm text-slate-900">{role.name}</h4>
                        <span className="px-2 py-0.5 bg-slate-200 text-slate-700 rounded text-[10px] font-bold">
                          {role.defaultWageType}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{role.description}</p>
                      
                      <div className="mt-3 pt-3 border-t border-slate-200/60 space-y-1 text-xs text-slate-600">
                        <div className="flex justify-between">
                          <span>Gaji Pokok Acuan:</span>
                          <span className="font-bold text-slate-900 font-mono">
                            {formatRupiah(role.defaultWageType === 'Harian' ? role.standardDailyWage : role.standardMonthlyWage)}/{role.defaultWageType === 'Harian' ? 'hari' : 'bln'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Uang Makan/Transport:</span>
                          <span className="font-bold text-slate-900 font-mono">
                            {formatRupiah(role.standardDailyAllowance)}/hari
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tarif Lembur:</span>
                          <span className="font-bold text-slate-900 font-mono">
                            {formatRupiah(role.standardOvertimeRate)}/jam
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/40 text-xs">
                      <span className="text-[11px] text-slate-400 font-semibold">{countAssigned} karyawan aktif</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRole({ ...role });
                            setIsRoleModalOpen(true);
                          }}
                          className="text-orange-600 hover:underline font-bold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRole(role.id, role.name)}
                          className="text-red-500 hover:underline font-bold"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Master Data Karyawan */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-sans font-bold text-base text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-orange-600" /> Data Karyawan TB. ERINA
                </h3>
                <p className="text-xs text-slate-500">Profil lengkap karyawan, nomor telepon, dan penyesuaian gaji</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const defaultRole = employeeRoles[0];
                    setEditingEmployee({
                      id: `emp_${Date.now()}`,
                      name: '',
                      role: defaultRole ? defaultRole.name : 'Kuli Muat',
                      phone: '',
                      address: '',
                      wageType: defaultRole ? defaultRole.defaultWageType : 'Harian',
                      dailyWage: defaultRole ? defaultRole.standardDailyWage : 95000,
                      monthlyWage: defaultRole ? defaultRole.standardMonthlyWage : 2400000,
                      dailyAllowance: defaultRole ? defaultRole.standardDailyAllowance : 25000,
                      overtimeRatePerHour: defaultRole ? defaultRole.standardOvertimeRate : 15000,
                      startDate: todayStr,
                      status: 'Aktif',
                      notes: ''
                    });
                    setIsEmployeeModalOpen(true);
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <UserPlus className="w-4 h-4 text-orange-400" /> Tambah Karyawan Baru
                </button>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari karyawan berdasarkan nama atau nomor HP..."
                  value={employeeSearch}
                  onChange={(e) => setEmployeeSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs text-slate-800 bg-slate-50"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50"
              >
                <option value="all">Semua Jenis Karyawan</option>
                {employeeRoles.map(r => (
                  <option key={r.id} value={r.name}>{r.name}</option>
                ))}
              </select>
            </div>

            {/* Employee Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {employees
                .filter(e => roleFilter === 'all' || e.role === roleFilter)
                .filter(e => e.name.toLowerCase().includes(employeeSearch.toLowerCase()) || e.phone.includes(employeeSearch))
                .map(emp => {
                  const kasbonBal = getEmployeeKasbonBalance(emp.id);

                  return (
                    <div key={emp.id} className="p-4 rounded-xl border border-slate-200/80 bg-white hover:border-orange-300 shadow-2xs transition-all flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="font-bold text-sm text-slate-900">{emp.name}</h4>
                            <span className="inline-block mt-0.5 text-xs text-slate-500 font-medium">{emp.role}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            emp.status === 'Aktif' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {emp.status}
                          </span>
                        </div>

                        <div className="mt-3 space-y-1 text-xs text-slate-600">
                          <div>HP: <span className="font-semibold text-slate-800">{emp.phone || '-'}</span></div>
                          {emp.address && <div className="text-[11px] text-slate-500">{emp.address}</div>}
                          <div className="pt-2 border-t border-slate-100 flex justify-between">
                            <span>Sistem Gaji:</span>
                            <span className="font-bold text-slate-800">{emp.wageType} ({formatRupiah(emp.wageType === 'Harian' ? emp.dailyWage : emp.monthlyWage)})</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Uang Makan:</span>
                            <span className="font-semibold text-slate-700">{formatRupiah(emp.dailyAllowance)}/hari</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Tarif Lembur:</span>
                            <span className="font-semibold text-slate-700">{formatRupiah(emp.overtimeRatePerHour)}/jam</span>
                          </div>
                          {kasbonBal > 0 && (
                            <div className="p-2 bg-amber-50 rounded-lg border border-amber-200/60 flex justify-between items-center text-xs text-amber-900 font-bold mt-1">
                              <span>Kasbon Aktif:</span>
                              <span className="font-mono">{formatRupiah(kasbonBal)}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEmployee({ ...emp });
                            setIsEmployeeModalOpen(true);
                          }}
                          className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEmployee(emp.id, emp.name)}
                          className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold transition-colors"
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INPUT / EDIT KARYAWAN */}
      {/* ========================================================================= */}
      {isEmployeeModalOpen && editingEmployee && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full border border-slate-200 shadow-2xl space-y-4 font-sans max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3">
              {editingEmployee.id.startsWith('emp_') ? 'Form Data Karyawan' : 'Edit Karyawan'}
            </h3>

            <form onSubmit={handleSaveEmployee} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Nama Lengkap Karyawan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Budi Santoso"
                  value={editingEmployee.name}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Jenis / Jabatan Karyawan</label>
                  <select
                    value={editingEmployee.role}
                    onChange={(e) => {
                      const newRole = e.target.value;
                      const roleDef = employeeRoles.find(r => r.name === newRole);
                      setEditingEmployee({
                        ...editingEmployee,
                        role: newRole,
                        wageType: roleDef ? roleDef.defaultWageType : editingEmployee.wageType,
                        dailyWage: roleDef ? roleDef.standardDailyWage : editingEmployee.dailyWage,
                        monthlyWage: roleDef ? roleDef.standardMonthlyWage : editingEmployee.monthlyWage,
                        dailyAllowance: roleDef ? roleDef.standardDailyAllowance : editingEmployee.dailyAllowance,
                        overtimeRatePerHour: roleDef ? roleDef.standardOvertimeRate : editingEmployee.overtimeRatePerHour
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                  >
                    {employeeRoles.map(r => (
                      <option key={r.id} value={r.name}>{r.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">Sistem Gaji</label>
                  <select
                    value={editingEmployee.wageType}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, wageType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                  >
                    <option value="Harian">Gaji Harian</option>
                    <option value="Bulanan">Gaji Bulanan</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">
                    {editingEmployee.wageType === 'Harian' ? 'Gaji Pokok / Hari' : 'Gaji Pokok / Bulan'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    value={editingEmployee.wageType === 'Harian' ? editingEmployee.dailyWage : editingEmployee.monthlyWage}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (editingEmployee.wageType === 'Harian') {
                        setEditingEmployee({ ...editingEmployee, dailyWage: val });
                      } else {
                        setEditingEmployee({ ...editingEmployee, monthlyWage: val });
                      }
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">Uang Makan / Hari</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={editingEmployee.dailyAllowance}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, dailyAllowance: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">Tarif Lembur / Jam</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={editingEmployee.overtimeRatePerHour}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, overtimeRatePerHour: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">No. Handphone / WhatsApp</label>
                  <input
                    type="text"
                    placeholder="08123456789"
                    value={editingEmployee.phone}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Status Karyawan</label>
                  <select
                    value={editingEmployee.status}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, status: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Non-Aktif">Non-Aktif</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Alamat Domisili</label>
                <input
                  type="text"
                  placeholder="Alamat tempat tinggal..."
                  value={editingEmployee.address || ''}
                  onChange={(e) => setEditingEmployee({ ...editingEmployee, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 bg-slate-50"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEmployeeModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl"
                >
                  Simpan Karyawan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INPUT / EDIT JENIS KARYAWAN (ROLE) */}
      {/* ========================================================================= */}
      {isRoleModalOpen && editingRole && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4 font-sans">
            <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3">
              Master Jenis Karyawan
            </h3>

            <form onSubmit={handleSaveRole} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Nama Jenis Karyawan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Sopir Dump Truk, Tukang Las"
                  value={editingRole.name}
                  onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Deskripsi Tugas</label>
                <textarea
                  rows={2}
                  placeholder="Tanggung jawab dan ruang lingkup pekerjaan..."
                  value={editingRole.description}
                  onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Default Sistem Gaji</label>
                  <select
                    value={editingRole.defaultWageType}
                    onChange={(e) => setEditingRole({ ...editingRole, defaultWageType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                  >
                    <option value="Harian">Harian</option>
                    <option value="Bulanan">Bulanan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 font-bold mb-1">
                    {editingRole.defaultWageType === 'Harian' ? 'Acuan Gaji / Hari' : 'Acuan Gaji / Bulan'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="5000"
                    value={editingRole.defaultWageType === 'Harian' ? editingRole.standardDailyWage : editingRole.standardMonthlyWage}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (editingRole.defaultWageType === 'Harian') {
                        setEditingRole({ ...editingRole, standardDailyWage: val });
                      } else {
                        setEditingRole({ ...editingRole, standardMonthlyWage: val });
                      }
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Uang Makan / Hari</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={editingRole.standardDailyAllowance}
                    onChange={(e) => setEditingRole({ ...editingRole, standardDailyAllowance: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Tarif Lembur / Jam</label>
                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={editingRole.standardOvertimeRate}
                    onChange={(e) => setEditingRole({ ...editingRole, standardOvertimeRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRoleModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl"
                >
                  Simpan Jenis
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INPUT KAS BON BARU */}
      {/* ========================================================================= */}
      {isKasbonModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-slate-200 shadow-2xl space-y-4 font-sans">
            <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-amber-600" /> Catat Kas Bon Karyawan
            </h3>

            <form onSubmit={handleCreateKasbon} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Pilih Karyawan</label>
                <select
                  value={newKasbonEmployeeId}
                  onChange={(e) => setNewKasbonEmployeeId(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                >
                  <option value="">-- Pilih Karyawan --</option>
                  {employees.filter(e => e.status === 'Aktif').map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Tanggal Pinjam</label>
                  <input
                    type="date"
                    value={newKasbonDate}
                    onChange={(e) => setNewKasbonDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Nominal Kas Bon (Rp)</label>
                  <input
                    type="number"
                    min="10000"
                    step="10000"
                    value={newKasbonAmount}
                    onChange={(e) => setNewKasbonAmount(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Keperluan / Keterangan</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Misal: Biaya berobat, perbaikan motor, kebutuhan mendesak..."
                  value={newKasbonReason}
                  onChange={(e) => setNewKasbonReason(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 bg-slate-50"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsKasbonModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl"
                >
                  Simpan Kas Bon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CICIL / BAYAR KAS BON MANUAL */}
      {/* ========================================================================= */}
      {repayModalKasbon && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-200 shadow-2xl space-y-4 font-sans">
            <h3 className="text-base font-black text-slate-900 border-b border-slate-100 pb-3">
              Bayar / Cicil Kas Bon
            </h3>
            
            <div className="p-3 bg-amber-50 rounded-xl text-xs space-y-1">
              <div className="font-bold text-amber-900">{repayModalKasbon.employeeName}</div>
              <div className="text-amber-800">
                Sisa Pinjaman: <strong>{formatRupiah(repayModalKasbon.amount - repayModalKasbon.paidAmount)}</strong>
              </div>
            </div>

            <form onSubmit={handleRepayKasbon} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-600 font-bold mb-1">Nominal Pembayaran (Rp)</label>
                <input
                  type="number"
                  min="1000"
                  max={repayModalKasbon.amount - repayModalKasbon.paidAmount}
                  step="5000"
                  value={repayAmount}
                  onChange={(e) => setRepayAmount(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl font-semibold text-slate-800 bg-slate-50 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1">Keterangan</label>
                <input
                  type="text"
                  placeholder="Misal: Cicilan tunai minggu ini"
                  value={repayNotes}
                  onChange={(e) => setRepayNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-slate-800 bg-slate-50"
                />
              </div>

              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRepayModalKasbon(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl"
                >
                  Simpan Pembayaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CETAK SLIP GAJI KARYAWAN (THERMAL / A4 FORMAT) */}
      {/* ========================================================================= */}
      {activePrintSlip && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-6 font-sans">
            {/* Header Action Bar */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                Pratinjau Slip Gaji
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3 py-1.5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs flex items-center gap-1 shadow-xs transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak
                </button>
                <button
                  type="button"
                  onClick={() => setActivePrintSlip(null)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition-colors"
                >
                  Tutup
                </button>
              </div>
            </div>

            {/* Printable Slip Paper (Clean Minimalist Thermal / Document Layout) */}
            <div id="printable-salary-slip" className="p-5 border border-slate-200 rounded-2xl bg-white space-y-4 font-mono text-xs text-slate-800">
              {/* Slip Header */}
              <div className="text-center border-b border-dashed border-slate-300 pb-3">
                <h2 className="text-base font-black tracking-tight text-slate-900 font-sans">{config.name || 'TB. ERINA'}</h2>
                <p className="text-[10px] text-slate-500">{config.address || 'Bahan Bangunan & Material Konstruksi'}</p>
                <p className="text-[10px] text-slate-500">Telp: {config.phone || '0812-3456-7890'}</p>
                <div className="mt-2 py-0.5 px-3 bg-slate-100 rounded inline-block font-sans font-bold text-[11px] text-slate-800">
                  SLIP GAJI KARYAWAN
                </div>
              </div>

              {/* Employee & Period Details */}
              <div className="space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-500">No. Slip:</span>
                  <span className="font-bold">{activePrintSlip.payrollNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Tanggal:</span>
                  <span>{activePrintSlip.paymentDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Nama:</span>
                  <span className="font-bold text-slate-900">{activePrintSlip.employeeName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Jabatan:</span>
                  <span>{activePrintSlip.employeeRole}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Periode:</span>
                  <span>{activePrintSlip.periodStart} s/d {activePrintSlip.periodEnd}</span>
                </div>
              </div>

              {/* Attendance Info */}
              <div className="border-t border-dashed border-slate-300 pt-2 text-[10px] text-slate-600 flex justify-between">
                <span>Kehadiran:</span>
                <span>
                  {activePrintSlip.presentDays} Hadir | {activePrintSlip.halfDays} 1/2 Hari | {activePrintSlip.overtimeHours} Jam Lembur
                </span>
              </div>

              {/* Earnings Breakdown */}
              <div className="border-t border-dashed border-slate-300 pt-2 space-y-1.5 text-[11px]">
                <div className="font-bold text-slate-900 font-sans text-xs">PENGHASILAN:</div>
                <div className="flex justify-between">
                  <span>Gaji Pokok Terhitung</span>
                  <span>{formatRupiah(activePrintSlip.baseWage)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Uang Makan & Transport</span>
                  <span>{formatRupiah(activePrintSlip.allowanceTotal)}</span>
                </div>
                {activePrintSlip.overtimeTotal > 0 && (
                  <div className="flex justify-between">
                    <span>Uang Lembur ({activePrintSlip.overtimeHours} jam)</span>
                    <span>{formatRupiah(activePrintSlip.overtimeTotal)}</span>
                  </div>
                )}
                {activePrintSlip.bonus > 0 && (
                  <div className="flex justify-between">
                    <span>Bonus / Insentif</span>
                    <span>{formatRupiah(activePrintSlip.bonus)}</span>
                  </div>
                )}
              </div>

              {/* Deductions Breakdown */}
              {(activePrintSlip.kasbonDeduction > 0 || activePrintSlip.otherDeduction > 0) && (
                <div className="border-t border-dashed border-slate-300 pt-2 space-y-1.5 text-[11px]">
                  <div className="font-bold text-slate-900 font-sans text-xs">POTONGAN:</div>
                  {activePrintSlip.kasbonDeduction > 0 && (
                    <div className="flex justify-between text-amber-800 font-semibold">
                      <span>Potong Kas Bon</span>
                      <span>- {formatRupiah(activePrintSlip.kasbonDeduction)}</span>
                    </div>
                  )}
                  {activePrintSlip.otherDeduction > 0 && (
                    <div className="flex justify-between text-rose-700">
                      <span>Potongan Lainnya</span>
                      <span>- {formatRupiah(activePrintSlip.otherDeduction)}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Total Net Salary */}
              <div className="border-t-2 border-slate-800 pt-2 flex justify-between items-center text-sm font-black">
                <span className="font-sans">TOTAL DITERIMA:</span>
                <span className="text-base text-emerald-800">{formatRupiah(activePrintSlip.netSalary)}</span>
              </div>
              <div className="text-right text-[10px] text-slate-500 font-sans">
                Metode Pembayaran: {activePrintSlip.paymentMethod}
              </div>

              {/* Signatures */}
              <div className="border-t border-dashed border-slate-300 pt-4 grid grid-cols-2 text-center text-[10px] font-sans">
                <div>
                  <div className="text-slate-500 mb-10">Penerima,</div>
                  <div className="font-bold text-slate-900 border-t border-slate-400 mx-3 pt-1">
                    {activePrintSlip.employeeName}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 mb-10">Kasir / Toko,</div>
                  <div className="font-bold text-slate-900 border-t border-slate-400 mx-3 pt-1">
                    TB. ERINA
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
