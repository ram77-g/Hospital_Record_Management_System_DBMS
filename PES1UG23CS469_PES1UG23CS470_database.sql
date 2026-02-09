-- -----------------------------------------------------------------
-- --- COMPLETE HOSPITAL DATABASE SCHEMA (MySQL DIALECT) ---
-- -----------------------------------------------------------------

-- --- 0. SCRIPT SETUP ---
SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0; -- Disable FK checks during table creation

-- -----------------------------------------------------------------
-- --- 1. TABLE DEFINITIONS ---
-- -----------------------------------------------------------------

-- Explanation: Removed 'Age' (calculated from Date_Of_Birth). Added index on 'Name'.
CREATE TABLE IF NOT EXISTS `Patient` (
  `Patient_ID` INT PRIMARY KEY AUTO_INCREMENT,
  `Name` VARCHAR(100) NOT NULL,
  `Email` VARCHAR(100) UNIQUE NOT NULL,
  `Password` VARCHAR(255) NOT NULL,
  `Date_Of_Birth` DATE NOT NULL,
  `Gender` ENUM('Male', 'Female', 'Other') NOT NULL,
  `Contact_No` VARCHAR(15),
  `Address` TEXT,
  `Blood_Group` VARCHAR(5),
  `Medical_History` TEXT, -- Stores pre-existing conditions/summary
  `Created_At` DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_patient_name` (`Name`)
) ENGINE=InnoDB;

-- Explanation: No changes.
CREATE TABLE IF NOT EXISTS `Department` (
  `Department_ID` INT PRIMARY KEY AUTO_INCREMENT,
  `Department_Name` VARCHAR(100) NOT NULL UNIQUE,
  `Location` VARCHAR(100)
) ENGINE=InnoDB;

-- Explanation: Added indexes on 'Name' and 'Specialization'. Added 'Available' field.
CREATE TABLE IF NOT EXISTS `Doctor` (
  `Doctor_ID` INT PRIMARY KEY AUTO_INCREMENT,
  `Name` VARCHAR(100) NOT NULL,
  `Email` VARCHAR(100) UNIQUE NOT NULL,
  `Password` VARCHAR(255) NOT NULL,
  `Specialization` VARCHAR(100),
  `Qualification` VARCHAR(200),
  `Experience` INT,
  `Contact_No` VARCHAR(15),
  `Department_ID` INT,
  `Created_At` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `Available` BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (`Department_ID`) REFERENCES `Department`(`Department_ID`) ON DELETE SET NULL,
  INDEX `idx_doctor_name` (`Name`),
  INDEX `idx_doctor_spec` (`Specialization`)
) ENGINE=InnoDB;

-- Explanation: No changes.
CREATE TABLE IF NOT EXISTS `Admin` (
  `Admin_ID` INT PRIMARY KEY AUTO_INCREMENT,
  `Name` VARCHAR(100) NOT NULL,
  `Email` VARCHAR(100) UNIQUE NOT NULL,
  `Password` VARCHAR(255) NOT NULL,
  `Role` VARCHAR(50) DEFAULT 'admin',
  `Created_At` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Explanation: Added 'Scheduled_By_Admin_ID' for logging. Added indexes.
CREATE TABLE IF NOT EXISTS `Appointment` (
  `Appointment_ID` INT PRIMARY KEY AUTO_INCREMENT,
  `Appointment_Date` DATE NOT NULL,
  `Appointment_Time` TIME NOT NULL,
  `Status` ENUM('Scheduled', 'Completed', 'Cancelled', 'No-Show') DEFAULT 'Scheduled',
  `Patient_ID` INT NOT NULL,
  `Doctor_ID` INT,
  `Scheduled_By_Admin_ID` INT, -- Logs who scheduled it
  FOREIGN KEY (`Patient_ID`) REFERENCES `Patient`(`Patient_ID`) ON DELETE CASCADE,
  FOREIGN KEY (`Doctor_ID`) REFERENCES `Doctor`(`Doctor_ID`) ON DELETE SET NULL,
  FOREIGN KEY (`Scheduled_By_Admin_ID`) REFERENCES `Admin`(`Admin_ID`) ON DELETE SET NULL,
  INDEX `idx_appt_patient` (`Patient_ID`),
  INDEX `idx_appt_doctor` (`Doctor_ID`),
  INDEX `idx_appt_datetime` (`Appointment_Date`, `Appointment_Time`)
) ENGINE=InnoDB;

-- Explanation: CRITICAL CHANGE. Added 'Doctor_ID' to log who created the record.
CREATE TABLE IF NOT EXISTS `Medical_Record` (
  `Record_ID` INT PRIMARY KEY AUTO_INCREMENT,
  `Patient_ID` INT NOT NULL,
  `Doctor_ID` INT, -- CRITICAL: Logs which doctor made the entry
  `Appointment_ID` INT,
  `Date_Created` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `Diagnosis` TEXT NULL,
  `Prescription` TEXT NULL,
  `Treatment_Notes` TEXT NULL,
  FOREIGN KEY (`Patient_ID`) REFERENCES `Patient`(`Patient_ID`) ON DELETE CASCADE,
  FOREIGN KEY (`Doctor_ID`) REFERENCES `Doctor`(`Doctor_ID`) ON DELETE SET NULL,
  FOREIGN KEY (`Appointment_ID`) REFERENCES `Appointment`(`Appointment_ID`) ON DELETE SET NULL,
  INDEX `idx_medrec_patient` (`Patient_ID`),
  INDEX `idx_medrec_doctor` (`Doctor_ID`),
  INDEX `idx_medrec_appt` (`Appointment_ID`)
) ENGINE=InnoDB;

-- Explanation: Made 'Total_Amount' a generated column. Added 'Created_By_Admin_ID' for logging.
CREATE TABLE IF NOT EXISTS `Billing` (
  `Bill_ID` INT PRIMARY KEY AUTO_INCREMENT,
  `Appointment_ID` INT NOT NULL,
  `Base_Fee` DECIMAL(10, 2) NOT NULL,
  `Additional_Charges` DECIMAL(10, 2) DEFAULT 0,
  `Total_Amount` DECIMAL(10, 2) GENERATED ALWAYS AS (`Base_Fee` + `Additional_Charges`) STORED,
  `Payment_Method` VARCHAR(50),
  `Payment_Status` ENUM('Paid', 'Pending', 'Cancelled') DEFAULT 'Pending',
  `Bill_Date` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `Created_By_Admin_ID` INT, -- Logs who created it
  FOREIGN KEY (`Appointment_ID`) REFERENCES `Appointment`(`Appointment_ID`) ON DELETE CASCADE,
  FOREIGN KEY (`Created_By_Admin_ID`) REFERENCES `Admin`(`Admin_ID`) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Explanation: Table to log doctor views, enabling the main business rule.
CREATE TABLE IF NOT EXISTS `Doctor_View_History` (
  `View_ID` INT PRIMARY KEY AUTO_INCREMENT,
  `Doctor_ID` INT NOT NULL,
  `Patient_ID` INT NOT NULL,
  `Viewed_At` DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`Doctor_ID`) REFERENCES `Doctor`(`Doctor_ID`) ON DELETE CASCADE,
  FOREIGN KEY (`Patient_ID`) REFERENCES `Patient`(`Patient_ID`) ON DELETE CASCADE,
  INDEX `idx_doc_pat_time` (`Doctor_ID`, `Patient_ID`, `Viewed_At`)
) ENGINE=InnoDB;

-- Explanation: General-purpose audit log table.
CREATE TABLE IF NOT EXISTS `Audit_Log` (
  `Audit_ID` INT PRIMARY KEY AUTO_INCREMENT,
  `TableName` VARCHAR(100) NOT NULL,
  `Record_PK` VARCHAR(100) NOT NULL,
  `Action` ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
  `User_ID` INT NULL, -- Can be Doctor_ID, Admin_ID, or even Patient_ID
  `User_Type` VARCHAR(50),
  `Change_Timestamp` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `Old_Values` TEXT,
  `New_Values` TEXT
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1; -- Re-enable FK checks

-- -----------------------------------------------------------------
-- --- 2. VIEWS ---
-- -----------------------------------------------------------------

-- Explanation: Comprehensive view for a patient's full history.
CREATE VIEW `v_patient_medical_history` AS
SELECT
    p.`Patient_ID`,
    p.`Name` AS `Patient_Name`,
    p.`Date_Of_Birth`,
    TIMESTAMPDIFF(YEAR, p.Date_Of_Birth, CURDATE()) AS `Patient_Age`, -- Age calculated on-the-fly
    p.`Gender`,
    p.`Medical_History` AS `Patient_History_Summary`,
    
    a.`Appointment_ID`,
    a.`Appointment_Date`,
    a.`Appointment_Time`,
    a.`Status` AS `Appointment_Status`,
    
    d.`Doctor_ID`,
    d.`Name` AS `Doctor_Name`,
    d.`Specialization`,
    
    mr.`Record_ID`,
    mr.`Date_Created` AS `Record_Date`,
    mr.`Diagnosis`,
    mr.`Prescription`,
    mr.`Treatment_Notes`
FROM
    `Patient` p
LEFT JOIN
    `Appointment` a ON p.`Patient_ID` = a.`Patient_ID`
LEFT JOIN
    `Medical_Record` mr ON a.`Appointment_ID` = mr.`Appointment_ID`
LEFT JOIN
    `Doctor` d ON a.`Doctor_ID` = d.`Doctor_ID`
ORDER BY
    p.`Patient_ID`, a.`Appointment_Date` DESC, a.`Appointment_Time` DESC;

-- Explanation: Summary view for doctor activity.
CREATE VIEW `v_doctor_overview` AS
SELECT
    d.`Doctor_ID`,
    d.`Name` AS `Doctor_Name`,
    d.`Specialization`,
    d.`Available`,
    dept.`Department_Name`,
    dept.`Location` AS `Department_Location`,
    COUNT(DISTINCT a.`Patient_ID`) AS `Unique_Patients_Seen`
FROM
    `Doctor` d
LEFT JOIN
    `Department` dept ON d.`Department_ID` = dept.`Department_ID`
LEFT JOIN
    `Appointment` a ON d.`Doctor_ID` = a.`Doctor_ID`
WHERE
    a.`Status` = 'Completed'
GROUP BY
    d.`Doctor_ID`, dept.`Department_Name`, dept.`Location`;

-- -----------------------------------------------------------------
-- --- 3. FUNCTIONS, PROCEDURES, AND TRIGGERS ---
-- -----------------------------------------------------------------

-- Change delimiter to allow for semicolons within the definitions
DELIMITER //

-- --- FUNCTIONS ---

-- Explanation: Helper function to check for a recent view. Returns 1 (TRUE) or 0 (FALSE).
CREATE FUNCTION `has_recent_view`(
    `p_doctor_id` INT,
    `p_patient_id` INT,
    `p_minutes` INT
)
RETURNS BOOLEAN
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE `v_count` INT;
    
    SELECT COUNT(*) INTO `v_count`
    FROM `Doctor_View_History`
    WHERE `Doctor_ID` = `p_doctor_id`
      AND `Patient_ID` = `p_patient_id`
      AND `Viewed_At` >= NOW() - INTERVAL `p_minutes` MINUTE;
      
    IF `v_count` > 0 THEN
        RETURN TRUE;
    ELSE
        RETURN FALSE;
    END IF;
END //

-- --- PROCEDURES ---

-- Explanation: Called by the application when a doctor opens a patient's history.
CREATE PROCEDURE `log_doctor_view`(
    IN `p_doctor_id` INT,
    IN `p_patient_id` INT
)
BEGIN
    INSERT INTO `Doctor_View_History` (`Doctor_ID`, `Patient_ID`)
    VALUES (`p_doctor_id`, `p_patient_id`);
END //

-- Explanation: Gets all history for one patient using the view.
CREATE PROCEDURE `get_patient_history`(
    IN `p_patient_id` INT
)
BEGIN
    SELECT * FROM `v_patient_medical_history`
    WHERE `Patient_ID` = `p_patient_id`;
END //

-- Explanation: Clean API endpoint for inserting a new diagnostic record.
CREATE PROCEDURE `insert_diagnostic`(
    IN `p_doctor_id` INT,
    IN `p_patient_id` INT,
    IN `p_appointment_id` INT,
    IN `p_diagnosis` TEXT,
    IN `p_prescription` TEXT,
    IN `p_notes` TEXT
)
BEGIN
    INSERT INTO `Medical_Record`
        (`Doctor_ID`, `Patient_ID`, `Appointment_ID`, `Diagnosis`, `Prescription`, `Treatment_Notes`)
    VALUES
        (`p_doctor_id`, `p_patient_id`, `p_appointment_id`, `p_diagnosis`, `p_prescription`, `p_notes`);
        
    SELECT LAST_INSERT_ID() AS 'New_Record_ID';
END //

-- --- TRIGGERS ---

-- Explanation: The CORE BUSINESS RULE. Blocks insert if no recent view is logged.
CREATE TRIGGER `trg_check_history_view_before_insert`
BEFORE INSERT ON `Medical_Record`
FOR EACH ROW
BEGIN
    -- Check if the doctor inserting the record (NEW.Doctor_ID)
    -- has viewed the patient's history (NEW.Patient_ID) in the last 60 minutes.
    IF NOT has_recent_view(NEW.Doctor_ID, NEW.Patient_ID, 60) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Error: Doctor must view patient history within 60 minutes before inserting a new medical record.';
    END IF;
END //

-- Explanation: Audit trigger for successful medical record inserts.
CREATE TRIGGER `trg_audit_medical_record_insert`
AFTER INSERT ON `Medical_Record`
FOR EACH ROW
BEGIN
    INSERT INTO `Audit_Log` 
        (`TableName`, `Record_PK`, `Action`, `User_ID`, `User_Type`, `New_Values`)
    VALUES 
        ('Medical_Record', 
         NEW.Record_ID, 
         'INSERT', 
         NEW.Doctor_ID, 
         'Doctor', 
         CONCAT('Diagnosis: ', IFNULL(NEW.Diagnosis, 'N/A'), '; Prescription: ', IFNULL(NEW.Prescription, 'N/A'))
        );
END //

-- Explanation: Audit trigger for changes to patient contact info.
CREATE TRIGGER `trg_audit_patient_update`
AFTER UPDATE ON `Patient`
FOR EACH ROW
BEGIN
    IF OLD.Contact_No <> NEW.Contact_No OR OLD.Address <> NEW.Address THEN
        INSERT INTO `Audit_Log` 
            (`TableName`, `Record_PK`, `Action`, `User_Type`, `Old_Values`, `New_Values`)
        VALUES 
            ('Patient', 
             NEW.Patient_ID, 
             'UPDATE',
             'Patient', -- Assumes patient updates their own info, adjust if admin/doctor does
             CONCAT('Contact: ', OLD.Contact_No, '; Address: ', OLD.Address),
             CONCAT('Contact: ', NEW.Contact_No, '; Address: ', NEW.Address)
            );
    END IF;
END //

-- Reset the delimiter back to normal
DELIMITER ;

-- -----------------------------------------------------------------
-- --- 4. SECURITY (ROLES & PRIVILEGES) ---
-- -----------------------------------------------------------------

-- 1. Create Roles
CREATE ROLE IF NOT EXISTS 'doctor_role', 'admin_role', 'patient_role';

-- 2. Grant Permissions to Doctor Role
GRANT SELECT ON `v_patient_medical_history` TO 'doctor_role';
GRANT EXECUTE ON PROCEDURE `log_doctor_view` TO 'doctor_role';
GRANT EXECUTE ON PROCEDURE `insert_diagnostic` TO 'doctor_role';
GRANT INSERT ON `Medical_Record` TO 'doctor_role';
GRANT SELECT ON `Patient` TO 'doctor_role';

-- 3. Grant Permissions to Admin Role
GRANT SELECT, INSERT, UPDATE ON `Appointment` TO 'admin_role';
GRANT SELECT, INSERT, UPDATE ON `Billing` TO 'admin_role';
GRANT SELECT, INSERT, UPDATE, DELETE ON `Doctor` TO 'admin_role';
GRANT SELECT, INSERT, UPDATE, DELETE ON `Department` TO 'admin_role';

-- 4. Create Sample Users and Assign Roles
-- (Use secure passwords in production)
-- CREATE USER 'dr_smith'@'%' IDENTIFIED BY 'a_secure_password';
-- GRANT 'doctor_role' TO 'dr_smith'@'%';
-- SET DEFAULT ROLE 'doctor_role' FOR 'dr_smith'@'%';

-- CREATE USER 'admin_user'@'%' IDENTIFIED BY 'another_secure_password';
-- GRANT 'admin_role' TO 'admin_user'@'%';
-- SET DEFAULT ROLE 'admin_role' FOR 'admin_user'@'%';

-- 5. Apply changes
FLUSH PRIVILEGES;

-- -----------------------------------------------------------------
-- --- 5. TEST CASES (COMMENTED OUT) ---
-- -----------------------------------------------------------------

-- --- PRE-REQUISITES (Assumes you've manually inserted test data) ---
-- INSERT INTO Patient (Name, Email, Password, Date_Of_Birth, Gender) VALUES ('Test Patient', 'patient@test.com', 'pass', '1990-01-01', 'Male');
-- INSERT INTO Doctor (Name, Email, Password, Specialization) VALUES ('Test Doctor', 'doctor@test.com', 'pass', 'Cardiology');
-- INSERT INTO Appointment (Appointment_Date, Appointment_Time, Patient_ID, Doctor_ID) VALUES (CURDATE(), '10:00:00', 1, 1);
-- -- SET @patient_id = 1;
-- -- SET @doctor_id = 1;
-- -- SET @appt_id = 1;

-- --- Test B: (FAIL) Attempt insert without viewing history ---
-- INSERT INTO `Medical_Record` 
--     (`Doctor_ID`, `Patient_ID`, `Appointment_ID`, `Diagnosis`)
-- VALUES
--     (@doctor_id, @patient_id, @appt_id, 'Acute Pharyngitis');
-- -- EXPECTED: Error Code: 1644. Error: Doctor must view patient history...

-- --- Test A: (SUCCESS) View history, then insert ---
-- -- 1. App calls this when doctor opens history page
-- CALL `log_doctor_view`(@doctor_id, @patient_id);

-- -- 2. Doctor submits diagnosis within 60 minutes
-- CALL `insert_diagnostic`(
--     @doctor_id,
--     @patient_id,
--     @appt_id,
--     'Acute Pharyngitis', -- p_diagnosis
--     'Amoxicillin 500mg', -- p_prescription
--     'Rest and fluids.'   -- p_notes
-- );
-- -- EXPECTED: Success, New_Record_ID is returned.

-- --- 3. Verification Queries ---
-- -- Check the view log
-- SELECT * FROM `Doctor_View_History` WHERE `Doctor_ID` = @doctor_id AND `Patient_ID` = @patient_id;
-- -- Check the audit log
-- SELECT * FROM `Audit_Log` WHERE `TableName` = 'Medical_Record';
-- -- Check the patient history view
-- CALL `get_patient_history`(@patient_id);

-- -----------------------------------------------------------------
-- --- END OF SCRIPT ---
-- -----------------------------------------------------------------