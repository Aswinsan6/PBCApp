namespace PBCApp.Models;

public enum PlayerStatus { Active, Inactive, Injured, Suspended }
public enum PlayerPosition { PointGuard, ShootingGuard, SmallForward, PowerForward, Center }
public enum BloodGroup { APos, ANeg, BPos, BNeg, ABPos, ABNeg, OPos, ONeg }
public enum AttendanceStatus { Present, Absent, Late, Excused }
public enum FeeType { Registration, Monthly, Tournament, Jersey, Travel, Other }
public enum PaymentStatus { Pending, Paid, Partial, Overdue }
public enum ExpenseCategory { CourtRent, Travel, Food, Hotel, Jersey, Basketballs, Referee, Medical, Miscellaneous }
public enum ClaimStatus { None, Pending, Approved, Rejected }
public enum TournamentStatus { Upcoming, Ongoing, Completed, Cancelled }
public enum JerseyCondition { New, Good, Fair, Poor }
public enum EquipmentType { Basketball, Cone, Whistle, Scoreboard, FirstAid, Pump, Bib, Other }
public enum EquipmentCondition { New, Good, Fair, Poor }
public enum UserRole { Admin, Coach, Manager, Player }
public enum DriveBackupType { PlayerPhoto, Bill, Report, Tournament, Attendance, Jersey }
public enum ReportType { Attendance, Fee, Tournament, Expense, Income, Player }
