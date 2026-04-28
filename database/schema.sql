-- =============================================
-- Système de Gestion d'École Privée
-- Schéma de Base de Données MySQL
-- =============================================

-- Création de la base de données
CREATE DATABASE IF NOT EXISTS ecole_privee 
CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ecole_privee;

-- =============================================
-- TABLES DE BASE (UTILISATEURS ET AUTHENTIFICATION)
-- =============================================

-- Rôles système
CREATE TABLE roles (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Permissions système
CREATE TABLE permissions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(150) NOT NULL,
    description TEXT NULL,
    module VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Relation rôle-permission
CREATE TABLE role_permission (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    role_id BIGINT UNSIGNED NOT NULL,
    permission_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_role_permission (role_id, permission_id)
);

-- Utilisateurs
CREATE TABLE users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    role_id BIGINT UNSIGNED NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    email_verified_at TIMESTAMP NULL,
    phone VARCHAR(20) NULL,
    password VARCHAR(255) NOT NULL,
    avatar VARCHAR(255) NULL,
    remember_token VARCHAR(100) NULL,
    status ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
    last_login_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (role_id) REFERENCES roles(id),
    INDEX idx_users_email (email),
    INDEX idx_users_role (role_id),
    INDEX idx_users_status (status)
);

-- =============================================
-- TABLES ACADÉMIQUES
-- =============================================

-- Niveaux scolaires
CREATE TABLE levels (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE,
    description TEXT NULL,
    order_index INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Classes
CREATE TABLE classes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    level_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE,
    capacity INT NOT NULL DEFAULT 30,
    room_number VARCHAR(20) NULL,
    academic_year VARCHAR(9) NOT NULL, -- Format: 2024-2025
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (level_id) REFERENCES levels(id),
    INDEX idx_classes_level (level_id),
    INDEX idx_classes_year (academic_year)
);

-- Enseignants
CREATE TABLE teachers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    employee_number VARCHAR(50) NOT NULL UNIQUE,
    specialization VARCHAR(100) NULL,
    qualification VARCHAR(100) NULL,
    experience_years INT DEFAULT 0,
    hire_date DATE NULL,
    salary DECIMAL(10,2) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_teachers_user (user_id),
    INDEX idx_teachers_number (employee_number)
);

-- Matières
CREATE TABLE subjects (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE,
    description TEXT NULL,
    coefficient DECIMAL(3,2) DEFAULT 1.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Relation classe-matière-enseignant
CREATE TABLE class_subject_teacher (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    class_id BIGINT UNSIGNED NOT NULL,
    subject_id BIGINT UNSIGNED NOT NULL,
    teacher_id BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    UNIQUE KEY unique_class_subject_teacher (class_id, subject_id, teacher_id)
);

-- Élèves
CREATE TABLE students (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    student_number VARCHAR(50) NOT NULL UNIQUE,
    birth_date DATE NOT NULL,
    birth_place VARCHAR(100) NULL,
    gender ENUM('M', 'F') NOT NULL,
    address TEXT NULL,
    medical_info TEXT NULL,
    enrollment_date DATE NOT NULL,
    previous_school VARCHAR(150) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_students_user (user_id),
    INDEX idx_students_number (student_number),
    INDEX idx_students_enrollment (enrollment_date)
);

-- Parents
CREATE TABLE parents (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    profession VARCHAR(100) NULL,
    employer VARCHAR(150) NULL,
    work_phone VARCHAR(20) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_parents_user (user_id)
);

-- Relation élève-parent
CREATE TABLE student_parent (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    parent_id BIGINT UNSIGNED NOT NULL,
    relationship ENUM('father', 'mother', 'guardian', 'other') NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (parent_id) REFERENCES parents(id) ON DELETE CASCADE,
    UNIQUE KEY unique_student_parent (student_id, parent_id)
);

-- Inscriptions aux classes
CREATE TABLE enrollments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    class_id BIGINT UNSIGNED NOT NULL,
    academic_year VARCHAR(9) NOT NULL,
    enrollment_date DATE NOT NULL,
    status ENUM('enrolled', 'transferred', 'graduated', 'withdrawn') DEFAULT 'enrolled',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
    UNIQUE KEY unique_student_class_year (student_id, class_id, academic_year),
    INDEX idx_enrollments_student (student_id),
    INDEX idx_enrollments_class (class_id),
    INDEX idx_enrollments_year (academic_year)
);

-- =============================================
-- TABLES PÉDAGOGIQUES (NOTES ET ÉVALUATIONS)
-- =============================================

-- Types d'évaluations
CREATE TABLE evaluation_types (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE,
    description TEXT NULL,
    weight DECIMAL(5,2) DEFAULT 1.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Évaluations
CREATE TABLE evaluations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    class_id BIGINT UNSIGNED NOT NULL,
    subject_id BIGINT UNSIGNED NOT NULL,
    teacher_id BIGINT UNSIGNED NOT NULL,
    evaluation_type_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NULL,
    max_score DECIMAL(5,2) NOT NULL DEFAULT 20.00,
    evaluation_date DATE NOT NULL,
    academic_year VARCHAR(9) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (class_id) REFERENCES classes(id),
    FOREIGN KEY (subject_id) REFERENCES subjects(id),
    FOREIGN KEY (teacher_id) REFERENCES teachers(id),
    FOREIGN KEY (evaluation_type_id) REFERENCES evaluation_types(id),
    INDEX idx_evaluations_class (class_id),
    INDEX idx_evaluations_subject (subject_id),
    INDEX idx_evaluations_date (evaluation_date)
);

-- Notes des élèves
CREATE TABLE grades (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    evaluation_id BIGINT UNSIGNED NOT NULL,
    student_id BIGINT UNSIGNED NOT NULL,
    score DECIMAL(5,2) NOT NULL,
    comment TEXT NULL,
    graded_by BIGINT UNSIGNED NOT NULL,
    graded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (evaluation_id) REFERENCES evaluations(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (graded_by) REFERENCES users(id),
    UNIQUE KEY unique_evaluation_student (evaluation_id, student_id),
    INDEX idx_grades_student (student_id),
    INDEX idx_grades_evaluation (evaluation_id)
);

-- =============================================
-- TABLES FINANCIÈRES
-- =============================================

-- Types de frais
CREATE TABLE fee_types (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    amount DECIMAL(10,2) NOT NULL,
    is_recurring BOOLEAN DEFAULT FALSE,
    frequency ENUM('monthly', 'quarterly', 'semester', 'yearly') NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Frais scolaires
CREATE TABLE school_fees (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    fee_type_id BIGINT UNSIGNED NOT NULL,
    academic_year VARCHAR(9) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    due_date DATE NOT NULL,
    status ENUM('pending', 'paid', 'overdue', 'waived') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (fee_type_id) REFERENCES fee_types(id),
    INDEX idx_school_fees_student (student_id),
    INDEX idx_school_fees_status (status),
    INDEX idx_school_fees_due (due_date)
);

-- Paiements
CREATE TABLE payments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'check', 'bank_transfer', 'credit_card', 'mobile_payment') NOT NULL,
    payment_date DATE NOT NULL,
    reference_number VARCHAR(100) NULL,
    description TEXT NULL,
    received_by BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (received_by) REFERENCES users(id),
    INDEX idx_payments_student (student_id),
    INDEX idx_payments_date (payment_date),
    INDEX idx_payments_method (payment_method)
);

-- Factures
CREATE TABLE invoices (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    total_amount DECIMAL(10,2) NOT NULL,
    paid_amount DECIMAL(10,2) DEFAULT 0.00,
    due_date DATE NOT NULL,
    status ENUM('draft', 'sent', 'paid', 'overdue', 'cancelled') DEFAULT 'draft',
    created_by BIGINT UNSIGNED NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_invoices_student (student_id),
    INDEX idx_invoices_status (status),
    INDEX idx_invoices_due (due_date)
);

-- Détails des factures
CREATE TABLE invoice_items (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    invoice_id BIGINT UNSIGNED NOT NULL,
    description VARCHAR(200) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
    INDEX idx_invoice_items_invoice (invoice_id)
);

-- =============================================
-- TABLES TRANSPORT SCOLAIRE
-- =============================================

-- Bus scolaires
CREATE TABLE buses (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    plate_number VARCHAR(20) NOT NULL UNIQUE,
    brand VARCHAR(50) NULL,
    model VARCHAR(50) NULL,
    capacity INT NOT NULL DEFAULT 50,
    year_manufacture INT NULL,
    status ENUM('active', 'maintenance', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    INDEX idx_buses_plate (plate_number),
    INDEX idx_buses_status (status)
);

-- Chauffeurs
CREATE TABLE drivers (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    license_number VARCHAR(50) NOT NULL UNIQUE,
    license_expiry DATE NOT NULL,
    phone VARCHAR(20) NOT NULL,
    hire_date DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_drivers_user (user_id),
    INDEX idx_drivers_license (license_number)
);

-- Itinéraires
CREATE TABLE routes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT NULL,
    start_point VARCHAR(200) NOT NULL,
    end_point VARCHAR(200) NOT NULL,
    distance_km DECIMAL(6,2) NULL,
    estimated_duration_minutes INT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    INDEX idx_routes_status (status)
);

-- Arrêts sur les itinéraires
CREATE TABLE route_stops (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    route_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    address VARCHAR(200) NULL,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    order_index INT NOT NULL,
    estimated_time TIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (route_id) REFERENCES routes(id) ON DELETE CASCADE,
    INDEX idx_route_stops_route (route_id),
    INDEX idx_route_stops_order (order_index)
);

-- Affectations bus-chauffeur-itinéraire
CREATE TABLE bus_assignments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    bus_id BIGINT UNSIGNED NOT NULL,
    driver_id BIGINT UNSIGNED NOT NULL,
    route_id BIGINT UNSIGNED NOT NULL,
    academic_year VARCHAR(9) NOT NULL,
    morning_departure_time TIME NOT NULL,
    afternoon_departure_time TIME NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (bus_id) REFERENCES buses(id),
    FOREIGN KEY (driver_id) REFERENCES drivers(id),
    FOREIGN KEY (route_id) REFERENCES routes(id),
    UNIQUE KEY unique_bus_assignment (bus_id, academic_year),
    INDEX idx_bus_assignments_route (route_id),
    INDEX idx_bus_assignments_year (academic_year)
);

-- Inscriptions au transport
CREATE TABLE bus_enrollments (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    student_id BIGINT UNSIGNED NOT NULL,
    bus_assignment_id BIGINT UNSIGNED NOT NULL,
    route_stop_id BIGINT UNSIGNED NOT NULL,
    academic_year VARCHAR(9) NOT NULL,
    enrollment_date DATE NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (bus_assignment_id) REFERENCES bus_assignments(id) ON DELETE CASCADE,
    FOREIGN KEY (route_stop_id) REFERENCES route_stops(id),
    UNIQUE KEY unique_student_bus_year (student_id, bus_assignment_id, academic_year),
    INDEX idx_bus_enrollments_student (student_id),
    INDEX idx_bus_enrollments_assignment (bus_assignment_id)
);

-- Positions GPS des bus (temps réel)
CREATE TABLE bus_locations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    bus_id BIGINT UNSIGNED NOT NULL,
    latitude DECIMAL(10,8) NOT NULL,
    longitude DECIMAL(11,8) NOT NULL,
    speed_kmh DECIMAL(5,2) NULL,
    heading DECIMAL(5,2) NULL,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bus_id) REFERENCES buses(id) ON DELETE CASCADE,
    INDEX idx_bus_locations_bus (bus_id),
    INDEX idx_bus_locations_timestamp (timestamp),
    INDEX idx_bus_coordinates (latitude, longitude)
);

-- =============================================
-- TABLES COMMUNICATION ET NOTIFICATIONS
-- =============================================

-- Types de notifications
CREATE TABLE notification_types (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    description TEXT NULL,
    template_email TEXT NULL,
    template_sms TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Notifications
CREATE TABLE notifications (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    notification_type_id BIGINT UNSIGNED NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    data JSON NULL,
    is_read BOOLEAN DEFAULT FALSE,
    sent_via_email BOOLEAN DEFAULT FALSE,
    sent_via_sms BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (notification_type_id) REFERENCES notification_types(id),
    INDEX idx_notifications_user (user_id),
    INDEX idx_notifications_read (is_read),
    INDEX idx_notifications_created (created_at)
);

-- Messages
CREATE TABLE messages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    sender_id BIGINT UNSIGNED NOT NULL,
    recipient_id BIGINT UNSIGNED NOT NULL,
    subject VARCHAR(200) NULL,
    content TEXT NOT NULL,
    attachment_url VARCHAR(255) NULL,
    is_read BOOLEAN DEFAULT FALSE,
    parent_message_id BIGINT UNSIGNED NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (sender_id) REFERENCES users(id),
    FOREIGN KEY (recipient_id) REFERENCES users(id),
    FOREIGN KEY (parent_message_id) REFERENCES messages(id),
    INDEX idx_messages_sender (sender_id),
    INDEX idx_messages_recipient (recipient_id),
    INDEX idx_messages_conversation (sender_id, recipient_id),
    INDEX idx_messages_read (is_read)
);

-- =============================================
-- TABLES EMPLOI DU TEMPS
-- =============================================

-- Créneaux horaires
CREATE TABLE time_slots (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    day_of_week ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday') NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    is_break BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_slot_day_time (day_of_week, start_time, end_time),
    INDEX idx_time_slots_day (day_of_week),
    INDEX idx_time_slots_time (start_time, end_time)
);

-- Emploi du temps
CREATE TABLE schedules (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    class_id BIGINT UNSIGNED NOT NULL,
    subject_id BIGINT UNSIGNED NOT NULL,
    teacher_id BIGINT UNSIGNED NOT NULL,
    time_slot_id BIGINT UNSIGNED NOT NULL,
    room_number VARCHAR(20) NULL,
    academic_year VARCHAR(9) NOT NULL,
    semester ENUM('first', 'second') NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE CASCADE,
    FOREIGN KEY (time_slot_id) REFERENCES time_slots(id) ON DELETE CASCADE,
    UNIQUE KEY unique_schedule (class_id, subject_id, teacher_id, time_slot_id, academic_year, semester),
    INDEX idx_schedules_class (class_id),
    INDEX idx_schedules_teacher (teacher_id),
    INDEX idx_schedules_subject (subject_id)
);

-- =============================================
-- TABLES LOGS ET AUDIT
-- =============================================

-- Logs d'activité
CREATE TABLE activity_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(50) NOT NULL,
    resource_id BIGINT UNSIGNED NULL,
    old_values JSON NULL,
    new_values JSON NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    INDEX idx_activity_logs_user (user_id),
    INDEX idx_activity_logs_action (action),
    INDEX idx_activity_logs_resource (resource_type, resource_id),
    INDEX idx_activity_logs_created (created_at)
);

-- Logs système
CREATE TABLE system_logs (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    level ENUM('debug', 'info', 'warning', 'error', 'critical') NOT NULL,
    message TEXT NOT NULL,
    context JSON NULL,
    file VARCHAR(255) NULL,
    line INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_system_logs_level (level),
    INDEX idx_system_logs_created (created_at)
);

-- =============================================
-- INSERTION DES DONNÉES DE BASE
-- =============================================

-- Rôles par défaut
INSERT INTO roles (name, display_name, description) VALUES
('admin', 'Administrateur', 'Accès complet au système'),
('director', 'Directeur', 'Gestion administrative et pédagogique'),
('teacher', 'Enseignant', 'Gestion des classes et notes'),
('student', 'Élève', 'Accès aux informations personnelles'),
('parent', 'Parent', 'Suivi des enfants'),
('accountant', 'Comptable', 'Gestion financière');

-- Permissions de base
INSERT INTO permissions (name, display_name, description, module) VALUES
-- Gestion des utilisateurs
('users.view', 'Voir les utilisateurs', 'Voir la liste des utilisateurs', 'users'),
('users.create', 'Créer un utilisateur', 'Créer de nouveaux utilisateurs', 'users'),
('users.edit', 'Modifier un utilisateur', 'Modifier les informations utilisateur', 'users'),
('users.delete', 'Supprimer un utilisateur', 'Supprimer des utilisateurs', 'users'),

-- Gestion des élèves
('students.view', 'Voir les élèves', 'Voir la liste des élèves', 'students'),
('students.create', 'Créer un élève', 'Inscrire de nouveaux élèves', 'students'),
('students.edit', 'Modifier un élève', 'Modifier les informations élèves', 'students'),
('students.delete', 'Supprimer un élève', 'Supprimer des élèves', 'students'),

-- Gestion des classes
('classes.view', 'Voir les classes', 'Voir la liste des classes', 'classes'),
('classes.create', 'Créer une classe', 'Créer de nouvelles classes', 'classes'),
('classes.edit', 'Modifier une classe', 'Modifier les informations classes', 'classes'),
('classes.delete', 'Supprimer une classe', 'Supprimer des classes', 'classes'),

-- Gestion des notes
('grades.view', 'Voir les notes', 'Voir les notes des élèves', 'grades'),
('grades.create', 'Ajouter des notes', 'Ajouter de nouvelles notes', 'grades'),
('grades.edit', 'Modifier des notes', 'Modifier les notes existantes', 'grades'),
('grades.delete', 'Supprimer des notes', 'Supprimer des notes', 'grades'),

-- Gestion financière
('finance.view', 'Voir les finances', 'Voir les informations financières', 'finance'),
('finance.create', 'Créer des factures', 'Créer de nouvelles factures', 'finance'),
('finance.edit', 'Modifier les finances', 'Modifier les informations financières', 'finance'),
('finance.delete', 'Supprimer les finances', 'Supprimer des données financières', 'finance'),

-- Gestion du transport
('transport.view', 'Voir le transport', 'Voir les informations de transport', 'transport'),
('transport.create', 'Créer des itinéraires', 'Créer de nouveaux itinéraires', 'transport'),
('transport.edit', 'Modifier le transport', 'Modifier les informations de transport', 'transport'),
('transport.delete', 'Supprimer le transport', 'Supprimer des données de transport', 'transport'),

-- Rapports
('reports.view', 'Voir les rapports', 'Voir les rapports et statistiques', 'reports'),
('reports.export', 'Exporter les rapports', 'Exporter des rapports', 'reports');

-- Types d'évaluations
INSERT INTO evaluation_types (name, code, description, weight) VALUES
('Devoir Surveillé', 'DS', 'Devoir surveillé régulier', 2.00),
('Examen', 'EXAM', 'Examen final', 4.00),
('Interrogation', 'INTERRO', 'Interrogation écrite', 1.00),
('Travail Pratique', 'TP', 'Travail pratique', 1.50),
('Oral', 'ORAL', 'Évaluation orale', 1.00);

-- Types de frais scolaires
INSERT INTO fee_types (name, description, amount, is_recurring, frequency) VALUES
('Frais d\'inscription', 'Frais d\'inscription annuelle', 5000.00, FALSE, NULL),
('Frais de scolarité', 'Frais mensuels de scolarité', 1500.00, TRUE, 'monthly'),
('Frais de transport', 'Frais mensuels de transport', 300.00, TRUE, 'monthly'),
('Frais de cantine', 'Frais mensuels de cantine', 250.00, TRUE, 'monthly'),
('Frais de matériel', 'Frais annuels de matériel scolaire', 800.00, FALSE, NULL);

-- Types de notifications
INSERT INTO notification_types (name, code, description) VALUES
('Nouvelle inscription', 'NEW_ENROLLMENT', 'Notification pour nouvelle inscription'),
('Paiement reçu', 'PAYMENT_RECEIVED', 'Notification de confirmation de paiement'),
('Note publiée', 'GRADE_PUBLISHED', 'Notification de nouvelle note'),
('Message reçu', 'MESSAGE_RECEIVED', 'Notification de nouveau message'),
('Retard bus', 'BUS_DELAY', 'Notification de retard du bus scolaire'),
('Facture générée', 'INVOICE_GENERATED', 'Notification de nouvelle facture');

-- =============================================
-- INDEX DE PERFORMANCE
-- =============================================

-- Index composites pour les requêtes fréquentes
CREATE INDEX idx_enrollments_student_class ON enrollments(student_id, class_id);
CREATE INDEX idx_grades_student_evaluation ON grades(student_id, evaluation_id);
CREATE INDEX idx_payments_student_date ON payments(student_id, payment_date);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);
CREATE INDEX idx_bus_locations_bus_timestamp ON bus_locations(bus_id, timestamp);
CREATE INDEX idx_activity_logs_user_date ON activity_logs(user_id, created_at);

-- =============================================
-- CONTRAINTES ET TRIGGERS
-- =============================================

-- Trigger pour mettre à jour les timestamps
DELIMITER //
CREATE TRIGGER before_users_update 
BEFORE UPDATE ON users 
FOR EACH ROW 
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END//

CREATE TRIGGER before_students_update 
BEFORE UPDATE ON students 
FOR EACH ROW 
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END//

CREATE TRIGGER before_teachers_update 
BEFORE UPDATE ON teachers 
FOR EACH ROW 
BEGIN
    SET NEW.updated_at = CURRENT_TIMESTAMP;
END//
DELIMITER ;

-- =============================================
-- VUES UTILES
-- =============================================

-- Vue pour les informations complètes des élèves
CREATE VIEW student_details AS
SELECT 
    s.id,
    s.student_number,
    u.first_name,
    u.last_name,
    u.email,
    u.phone,
    s.birth_date,
    s.gender,
    c.name as class_name,
    l.name as level_name,
    e.academic_year,
    u.status
FROM students s
JOIN users u ON s.user_id = u.id
JOIN enrollments e ON s.id = e.student_id
JOIN classes c ON e.class_id = c.id
JOIN levels l ON c.level_id = l.id
WHERE s.deleted_at IS NULL;

-- Vue pour les informations complètes des enseignants
CREATE VIEW teacher_details AS
SELECT 
    t.id,
    t.employee_number,
    u.first_name,
    u.last_name,
    u.email,
    u.phone,
    t.specialization,
    t.qualification,
    t.experience_years,
    t.hire_date
FROM teachers t
JOIN users u ON t.user_id = u.id
WHERE t.deleted_at IS NULL;

-- Vue pour les statistiques de paiement
CREATE VIEW payment_statistics AS
SELECT 
    s.id as student_id,
    CONCAT(u.first_name, ' ', u.last_name) as student_name,
    sf.total_fees,
    COALESCE(SUM(p.amount), 0) as total_paid,
    sf.total_fees - COALESCE(SUM(p.amount), 0) as balance_due
FROM students s
JOIN users u ON s.user_id = u.id
LEFT JOIN (
    SELECT student_id, SUM(amount) as total_fees
    FROM school_fees 
    WHERE deleted_at IS NULL
    GROUP BY student_id
) sf ON s.id = sf.student_id
LEFT JOIN payments p ON s.id = p.student_id AND p.deleted_at IS NULL
WHERE s.deleted_at IS NULL
GROUP BY s.id, u.first_name, u.last_name, sf.total_fees;

-- =============================================
-- PROCÉDURES STOCKÉES UTILES
-- =============================================

DELIMITER //

-- Procédure pour calculer la moyenne d'un élève
CREATE PROCEDURE CalculateStudentAverage(
    IN p_student_id BIGINT,
    IN p_academic_year VARCHAR(9),
    OUT p_average DECIMAL(5,2)
)
BEGIN
    SELECT AVG(g.score) 
    INTO p_average
    FROM grades g
    JOIN evaluations e ON g.evaluation_id = e.id
    WHERE g.student_id = p_student_id 
    AND e.academic_year = p_academic_year
    AND g.deleted_at IS NULL
    AND e.deleted_at IS NULL;
END//

-- Procédure pour générer les factures mensuelles
CREATE PROCEDURE GenerateMonthlyInvoices(
    IN p_month INT,
    IN p_year INT,
    IN p_academic_year VARCHAR(9)
)
BEGIN
    -- Implémentation à développer selon les besoins
    SELECT 'Procédure de génération de factures mensuelles' as message;
END//

DELIMITER ;

-- =============================================
-- FIN DU SCHÉMA
-- =============================================
