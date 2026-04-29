<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\TeacherController;
use App\Http\Controllers\Api\ClassController;
use App\Http\Controllers\Api\LevelController;
use App\Http\Controllers\Api\SubjectController;
use App\Http\Controllers\Api\GradeController;
use App\Http\Controllers\Api\EvaluationController;
use App\Http\Controllers\Api\ScheduleController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\TransportController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\ReportController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Public routes
Route::prefix('auth')->group(function () {
    Route::post('login', [AuthController::class, 'login']);
    Route::post('register', [AuthController::class, 'register']);

    // Password reset routes
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);

    // Email verification
    Route::post('verify-email', [AuthController::class, 'verifyEmail']);
    Route::post('resend-verification', [AuthController::class, 'resendVerification']);
});

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    // Auth routes
    Route::prefix('auth')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
        Route::post('logout-all', [AuthController::class, 'logoutAll']);
        Route::post('refresh', [AuthController::class, 'refresh']);
        Route::post('change-password', [AuthController::class, 'changePassword']);
    });

    // Dashboard routes
    Route::get('dashboard/admin', [DashboardController::class, 'index']);
    Route::get('dashboard/teacher', [DashboardController::class, 'teacherStats']);
    Route::get('dashboard/student', [DashboardController::class, 'studentStats']);

    // User management routes (Admin/Director only)
    Route::middleware(['role:admin|director'])->prefix('users')->group(function () {
        Route::get('/', [UserController::class, 'index']);
        Route::post('/', [UserController::class, 'store']);
        Route::get('{user}', [UserController::class, 'show']);
        Route::put('{user}', [UserController::class, 'update']);
        Route::delete('{user}', [UserController::class, 'destroy']);
        Route::post('{user}/toggle-status', [UserController::class, 'toggleStatus']);
        Route::post('{user}/reset-password', [UserController::class, 'resetPassword']);
    });

    // Student routes
    Route::middleware('permission:students.view')->prefix('students')->group(function () {
        Route::get('/', [StudentController::class, 'index']);
        Route::get('{student}', [StudentController::class, 'show']);

        Route::middleware('permission:students.create')->group(function () {
            Route::post('/', [StudentController::class, 'store']);
        });

        Route::middleware('permission:students.edit')->group(function () {
            Route::put('{student}', [StudentController::class, 'update']);
            Route::post('{student}/enroll', [StudentController::class, 'enroll']);
            Route::post('{student}/transfer', [StudentController::class, 'transfer']);
        });

        Route::middleware('permission:students.delete')->group(function () {
            Route::delete('{student}', [StudentController::class, 'destroy']);
        });

        // Student-specific routes
        Route::get('{student}/grades', [StudentController::class, 'grades']);
        Route::get('{student}/attendance', [StudentController::class, 'attendance']);
        Route::get('{student}/payments', [StudentController::class, 'payments']);
        Route::get('{student}/transport', [StudentController::class, 'transport']);
    });

    // Teacher routes
    Route::middleware('permission:teachers.view')->prefix('teachers')->group(function () {
        Route::get('/', [TeacherController::class, 'index']);
        Route::get('{teacher}', [TeacherController::class, 'show']);

        Route::middleware('permission:teachers.create')->group(function () {
            Route::post('/', [TeacherController::class, 'store']);
        });

        Route::middleware('permission:teachers.edit')->group(function () {
            Route::put('{teacher}', [TeacherController::class, 'update']);
            Route::post('{teacher}/assign-subject', [TeacherController::class, 'assignSubject']);
            Route::post('{teacher}/assign-class', [TeacherController::class, 'assignClass']);
        });

        Route::middleware('permission:teachers.delete')->group(function () {
            Route::delete('{teacher}', [TeacherController::class, 'destroy']);
        });

        // Teacher-specific routes
        Route::get('{teacher}/classes', [TeacherController::class, 'classes']);
        Route::get('{teacher}/subjects', [TeacherController::class, 'subjects']);
        Route::get('{teacher}/schedule', [TeacherController::class, 'schedule']);
    });

    // Class routes
    Route::middleware('permission:classes.view')->prefix('classes')->group(function () {
        Route::get('/', [ClassController::class, 'index']);
        Route::get('{class}', [ClassController::class, 'show']);

        Route::middleware('permission:classes.create')->group(function () {
            Route::post('/', [ClassController::class, 'store']);
        });

        Route::middleware('permission:classes.edit')->group(function () {
            Route::put('{class}', [ClassController::class, 'update']);
            Route::post('{class}/add-student', [ClassController::class, 'addStudent']);
            Route::post('{class}/remove-student', [ClassController::class, 'removeStudent']);
            Route::post('{class}/assign-teacher', [ClassController::class, 'assignTeacher']);
        });

        Route::middleware('permission:classes.delete')->group(function () {
            Route::delete('{class}', [ClassController::class, 'destroy']);
        });

        // Class-specific routes
        Route::get('{class}/students', [ClassController::class, 'students']);
        Route::get('{class}/teachers', [ClassController::class, 'teachers']);
        Route::get('{class}/schedule', [ClassController::class, 'schedule']);
        Route::get('{class}/grades', [ClassController::class, 'grades']);
    });

    // Subject routes
    Route::middleware('permission:subjects.view')->prefix('subjects')->group(function () {
        Route::get('/', [SubjectController::class, 'index']);
        Route::get('{subject}', [SubjectController::class, 'show']);

        Route::middleware('permission:subjects.create')->group(function () {
            Route::post('/', [SubjectController::class, 'store']);
        });

        Route::middleware('permission:subjects.edit')->group(function () {
            Route::put('{subject}', [SubjectController::class, 'update']);
        });

        Route::middleware('permission:subjects.delete')->group(function () {
            Route::delete('{subject}', [SubjectController::class, 'destroy']);
        });
    });

    // Level routes
    Route::middleware('permission:settings.view')->prefix('levels')->group(function () {
        Route::get('/', [LevelController::class, 'index']);
        Route::get('{level}', [LevelController::class, 'show']);
        
        Route::middleware('role:admin|director')->group(function () {
            Route::post('/', [LevelController::class, 'store']);
            Route::put('{level}', [LevelController::class, 'update']);
            Route::delete('{level}', [LevelController::class, 'destroy']);
        });
    });

    // Grade routes
    Route::middleware('permission:grades.view')->prefix('grades')->group(function () {
        Route::get('/', [GradeController::class, 'index']);
        Route::get('{grade}', [GradeController::class, 'show']);

        Route::middleware('permission:grades.create')->group(function () {
            Route::post('/', [GradeController::class, 'store']);
            Route::post('bulk', [GradeController::class, 'bulkStore']);
        });

        Route::middleware('permission:grades.edit')->group(function () {
            Route::put('{grade}', [GradeController::class, 'update']);
        });

        Route::middleware('permission:grades.delete')->group(function () {
            Route::delete('{grade}', [GradeController::class, 'destroy']);
        });

        // Grade-specific routes
        Route::get('student/{student}', [GradeController::class, 'studentGrades']);
        Route::get('class/{class}/subject/{subject}', [GradeController::class, 'classSubjectGrades']);
        Route::get('evaluation/{evaluation}', [GradeController::class, 'evaluationGrades']);
    });

    // Evaluation routes
    Route::middleware('permission:evaluations.view')->prefix('evaluations')->group(function () {
        Route::get('/', [EvaluationController::class, 'index']);
        Route::get('{evaluation}', [EvaluationController::class, 'show']);

        Route::middleware('permission:evaluations.create')->group(function () {
            Route::post('/', [EvaluationController::class, 'store']);
        });

        Route::middleware('permission:evaluations.edit')->group(function () {
            Route::put('{evaluation}', [EvaluationController::class, 'update']);
            Route::post('{evaluation}/publish', [EvaluationController::class, 'publish']);
        });

        Route::middleware('permission:evaluations.delete')->group(function () {
            Route::delete('{evaluation}', [EvaluationController::class, 'destroy']);
        });

        // Evaluation-specific routes
        Route::get('{evaluation}/grades', [EvaluationController::class, 'grades']);
        Route::post('{evaluation}/grades', [EvaluationController::class, 'storeGrades']);
    });

    // Schedule routes
    Route::middleware('permission:schedules.view')->prefix('schedules')->group(function () {
        Route::get('/', [ScheduleController::class, 'index']);
        Route::get('{schedule}', [ScheduleController::class, 'show']);

        Route::middleware('permission:schedules.create')->group(function () {
            Route::post('/', [ScheduleController::class, 'store']);
        });

        Route::middleware('permission:schedules.edit')->group(function () {
            Route::put('{schedule}', [ScheduleController::class, 'update']);
        });

        Route::middleware('permission:schedules.delete')->group(function () {
            Route::delete('{schedule}', [ScheduleController::class, 'destroy']);
        });

        // Schedule-specific routes
        Route::get('class/{class}', [ScheduleController::class, 'classSchedule']);
        Route::get('teacher/{teacher}', [ScheduleController::class, 'teacherSchedule']);
        Route::get('student/{student}', [ScheduleController::class, 'studentSchedule']);
        Route::get('room/{room}', [ScheduleController::class, 'roomSchedule']);
    });

    // Payment routes
    Route::middleware('permission:payments.view')->prefix('payments')->group(function () {
        Route::get('/', [PaymentController::class, 'index']);
        Route::get('{payment}', [PaymentController::class, 'show']);

        Route::middleware('permission:payments.create')->group(function () {
            Route::post('/', [PaymentController::class, 'store']);
        });

        Route::middleware('permission:payments.edit')->group(function () {
            Route::put('{payment}', [PaymentController::class, 'update']);
        });

        Route::middleware('permission:payments.delete')->group(function () {
            Route::delete('{payment}', [PaymentController::class, 'destroy']);
        });

        // Payment-specific routes
        Route::get('student/{student}', [PaymentController::class, 'studentPayments']);
        Route::post('{payment}/confirm', [PaymentController::class, 'confirm']);
        Route::post('{payment}/cancel', [PaymentController::class, 'cancel']);
    });

    // Invoice routes
    Route::middleware('permission:invoices.view')->prefix('invoices')->group(function () {
        Route::get('/', [InvoiceController::class, 'index']);
        Route::get('{invoice}', [InvoiceController::class, 'show']);

        Route::middleware('permission:invoices.create')->group(function () {
            Route::post('/', [InvoiceController::class, 'store']);
            Route::post('bulk', [InvoiceController::class, 'bulkStore']);
        });

        Route::middleware('permission:invoices.edit')->group(function () {
            Route::put('{invoice}', [InvoiceController::class, 'update']);
            Route::post('{invoice}/send', [InvoiceController::class, 'send']);
            Route::post('{invoice}/mark-paid', [InvoiceController::class, 'markPaid']);
        });

        Route::middleware('permission:invoices.delete')->group(function () {
            Route::delete('{invoice}', [InvoiceController::class, 'destroy']);
        });

        // Invoice-specific routes
        Route::get('student/{student}', [InvoiceController::class, 'studentInvoices']);
        Route::get('{invoice}/pdf', [InvoiceController::class, 'downloadPdf']);
        Route::post('{invoice}/send-email', [InvoiceController::class, 'sendEmail']);
    });

    // Transport routes
    Route::middleware('permission:transport.view')->prefix('transport')->group(function () {
        Route::get('/', [TransportController::class, 'index']);

        Route::middleware('permission:transport.create')->group(function () {
            Route::post('buses', [TransportController::class, 'storeBus']);
            Route::post('routes', [TransportController::class, 'storeRoute']);
            Route::post('assignments', [TransportController::class, 'storeAssignment']);
            Route::post('enrollments', [TransportController::class, 'storeEnrollment']);
        });

        Route::middleware('permission:transport.edit')->group(function () {
            Route::put('buses/{bus}', [TransportController::class, 'updateBus']);
            Route::put('routes/{route}', [TransportController::class, 'updateRoute']);
            Route::put('assignments/{assignment}', [TransportController::class, 'updateAssignment']);
        });

        Route::middleware('permission:transport.delete')->group(function () {
            Route::delete('buses/{bus}', [TransportController::class, 'destroyBus']);
            Route::delete('routes/{route}', [TransportController::class, 'destroyRoute']);
            Route::delete('assignments/{assignment}', [TransportController::class, 'destroyAssignment']);
        });

        // Transport-specific routes
        Route::get('buses', [TransportController::class, 'buses']);
        Route::get('routes', [TransportController::class, 'routes']);
        Route::get('assignments', [TransportController::class, 'assignments']);
        Route::get('enrollments', [TransportController::class, 'enrollments']);
        Route::get('bus/{bus}/location', [TransportController::class, 'busLocation']);
        Route::get('bus/{bus}/students', [TransportController::class, 'busStudents']);
        Route::post('bus/{bus}/location', [TransportController::class, 'updateBusLocation']);
    });

    // Notification routes
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('{notification}', [NotificationController::class, 'show']);
        Route::post('{notification}/mark-read', [NotificationController::class, 'markRead']);
        Route::post('mark-all-read', [NotificationController::class, 'markAllRead']);
        Route::delete('{notification}', [NotificationController::class, 'destroy']);

        // Admin/Director notification routes
        Route::middleware('role:admin|director')->group(function () {
            Route::post('/', [NotificationController::class, 'store']);
            Route::post('bulk', [NotificationController::class, 'bulkStore']);
            Route::post('send', [NotificationController::class, 'send']);
        });
    });

    // Message routes
    Route::prefix('messages')->group(function () {
        Route::get('/', [MessageController::class, 'index']);
        Route::get('{message}', [MessageController::class, 'show']);
        Route::post('/', [MessageController::class, 'store']);
        Route::put('{message}', [MessageController::class, 'update']);
        Route::delete('{message}', [MessageController::class, 'destroy']);
        Route::post('{message}/mark-read', [MessageController::class, 'markRead']);

        // Message-specific routes
        Route::get('conversation/{user}', [MessageController::class, 'conversation']);
        Route::get('unread/count', [MessageController::class, 'unreadCount']);
        Route::post('mark-all-read', [MessageController::class, 'markAllRead']);
    });

    // Report routes
    Route::middleware('permission:reports.view')->prefix('reports')->group(function () {
        Route::get('/', [ReportController::class, 'index']);

        Route::middleware('permission:reports.export')->group(function () {
            Route::get('students/export', [ReportController::class, 'exportStudents']);
            Route::get('grades/export', [ReportController::class, 'exportGrades']);
            Route::get('payments/export', [ReportController::class, 'exportPayments']);
            Route::get('attendance/export', [ReportController::class, 'exportAttendance']);
        });

        // Report-specific routes
        Route::get('students/statistics', [ReportController::class, 'studentStatistics']);
        Route::get('grades/statistics', [ReportController::class, 'gradeStatistics']);
        Route::get('payments/statistics', [ReportController::class, 'paymentStatistics']);
        Route::get('attendance/statistics', [ReportController::class, 'attendanceStatistics']);
        Route::get('transport/statistics', [ReportController::class, 'transportStatistics']);
    });
});

// File upload routes
Route::middleware('auth:sanctum')->prefix('files')->group(function () {
    Route::post('upload', [App\Http\Controllers\Api\FileController::class, 'upload']);
    Route::get('download/{file}', [App\Http\Controllers\Api\FileController::class, 'download']);
    Route::delete('{file}', [App\Http\Controllers\Api\FileController::class, 'destroy']);
});

// System routes (Admin only)
Route::middleware(['auth:sanctum', 'role:admin'])->prefix('system')->group(function () {
    Route::get('info', [App\Http\Controllers\Api\SystemController::class, 'info']);
    Route::get('logs', [App\Http\Controllers\Api\SystemController::class, 'logs']);
    Route::get('backup', [App\Http\Controllers\Api\SystemController::class, 'backup']);
    Route::post('maintenance', [App\Http\Controllers\Api\SystemController::class, 'maintenance']);
    Route::get('cache/clear', [App\Http\Controllers\Api\SystemController::class, 'clearCache']);
});

// Health check route
Route::get('health', function () {
    return response()->json([
        'status' => 'ok',
        'timestamp' => now()->toISOString(),
        'version' => config('app.version', '1.0.0'),
    ]);
});
