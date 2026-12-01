// ── Auth Models ────────────────────────────────────────────────────────────────
export interface LoginRequest { email: string; password: string; }

export interface AuthResponse {
  accessToken: string; refreshToken: string; expiry: string;
  userId: string; fullName: string; email: string; role: string;
}

export interface ApiResponse<T> {
  success: boolean; message?: string; data: T; errors: string[];
}

// ── Player Models ──────────────────────────────────────────────────────────────
export interface PlayerList {
  id: number; fullName: string; jerseyNumber: number;
  position: string; status: string; photoUrl?: string; age: number;
}

export interface Player extends PlayerList {
  dateOfBirth: string; height?: string; weight?: string;
  bloodGroup: string; mobile: string; parentContact?: string;
  emergencyContact?: string; address?: string; joiningDate: string;
  medicalNotes?: string; jerseySize?: string;
  statistics?: PlayerStats;
}

export interface PlayerStats {
  totalMatches: number; totalPoints: number; totalRebounds: number;
  totalAssists: number; totalSteals: number; totalBlocks: number;
  totalTurnovers: number; totalMinutes: number; mvpAwards: number;
  fieldGoalPercentage: number; threePointPercentage: number; freeThrowPercentage: number;
}

// ── Attendance ─────────────────────────────────────────────────────────────────
export interface AttendanceRecord {
  id: number; playerId: number; playerName: string;
  jerseyNumber: number; date: string; status: string; notes?: string;
}

export interface AttendanceSummary {
  date: string; totalPlayers: number; present: number;
  absent: number; late: number; excused: number; attendancePercentage: number;
}

// ── Fee ────────────────────────────────────────────────────────────────────────
export interface Fee {
  id: number; playerId: number; playerName: string; feeType: string;
  amount: number; paidAmount: number; balanceAmount: number;
  status: string; dueDate: string; paidDate?: string;
  receiptNumber?: string; notes?: string; tournamentName?: string;
}

export interface FeeSummary {
  totalCollected: number; totalPending: number; totalOverdue: number;
  pendingCount: number; overdueCount: number;
}

// ── Expense ────────────────────────────────────────────────────────────────────
export interface Expense {
  id: number; description: string; category: string; amount: number;
  date: string; notes?: string; billUrl?: string; billUrls?: string[];
  tournamentId?: number; tournamentName?: string; createdByName?: string; createdAt: string;
  isPlayerClaim: boolean; claimStatus: string; claimNotes?: string;
  approvedByName?: string; approvedAt?: string;
}

// ── Tournament ─────────────────────────────────────────────────────────────────
export interface Tournament {
  id: number; name: string; venue?: string; startDate: string;
  endDate: string; status: string; description?: string;
  coachNotes?: string; fixturesCount: number; wonCount: number; lostCount: number;
}

export interface Fixture {
  id: number; tournamentId: number; tournamentName: string;
  opponent: string; matchDate: string; matchTime?: string;
  venue?: string; ourScore?: number; opponentScore?: number;
  isWon?: boolean; bestPlayerId?: number; bestPlayerName?: string;
  youTubeUrl?: string; notes?: string;
}

// ── Match ──────────────────────────────────────────────────────────────────────
export interface Match {
  id: number; opponent: string; matchDate: string; venue?: string;
  q1Score: number; q2Score: number; q3Score: number; q4Score: number;
  overtimeScore: number; opponentQ1Score: number; opponentQ2Score: number;
  opponentQ3Score: number; opponentQ4Score: number; opponentOvertimeScore: number;
  finalScore: number; opponentFinalScore: number; isWon: boolean;
  mvpPlayerName?: string; coachNotes?: string; tournamentName?: string;
  playerStats: MatchStat[];
}

export interface MatchStat {
  playerId: number; playerName: string; jerseyNumber: number;
  points: number; rebounds: number; assists: number; steals: number;
  blocks: number; turnovers: number; minutesPlayed: number;
  fieldGoalPercentage: number; threePointPercentage: number;
  freeThrowPercentage: number; isMvp: boolean;
}

// ── Jersey / Equipment ─────────────────────────────────────────────────────────
export interface Jersey {
  id: number; jerseyNumber: number; size?: string; condition: string;
  isAvailable: boolean; assignedToPlayerId?: number;
  assignedToPlayerName?: string; assignedDate?: string;
  returnedDate?: string; notes?: string;
}

export interface Equipment {
  id: number; name: string; type: string; quantity: number;
  condition: string; notes?: string; updatedAt: string;
}

// ── Sponsor ────────────────────────────────────────────────────────────────────
export interface Sponsor {
  id: number; name: string; amount: number; logoUrl?: string;
  contactPerson?: string; contactMobile?: string; email?: string;
  expiryDate?: string; isActive: boolean; notes?: string;
}

// ── Dashboard ──────────────────────────────────────────────────────────────────
export interface Dashboard {
  totalPlayers: number; activePlayers: number; pendingFees: number;
  currentBalance: number; totalIncome: number; totalExpenses: number;
  recentExpenses: number; recentIncome: number;
  todayAttendance: { totalPlayers: number; present: number; absent: number; late: number; excused: number; };
  upcomingTournament?: { id: number; name: string; venue?: string; startDate: string; daysRemaining: number; };
  monthlyFinance: { year: number; month: number; monthName: string; income: number; expenses: number; }[];
  monthlyAttendance: { year: number; month: number; monthName: string; attendancePercentage: number; }[];
  topScorers: { playerId: number; playerName: string; jerseyNumber: number; photoUrl?: string; value: number; statLabel: string; }[];
  topRebounders: { playerId: number; playerName: string; jerseyNumber: number; photoUrl?: string; value: number; statLabel: string; }[];
}

// ── Report ─────────────────────────────────────────────────────────────────────
export interface Report {
  id: number; title: string; type: string; fromDate: string;
  toDate: string; format: string; downloadUrl?: string;
  generatedByName?: string; generatedAt: string;
}

// ── Gallery & Documents ────────────────────────────────────────────────────────
export interface GalleryPhoto {
  id: number; caption?: string; fileName: string; contentType: string; sizeBytes: number;
  tournamentId?: number; tournamentName?: string; uploadedByName?: string; uploadedAt: string;
}

export interface DocumentItem {
  id: number; title: string; category: string; description?: string; fileName: string;
  contentType: string; sizeBytes: number; uploadedByName?: string; uploadedAt: string;
}
