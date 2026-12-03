-- Add cancellation support to existing tables
-- Run this script to add cancellation functionality

-- Add cancellation fields to userBooking table
ALTER TABLE userBooking 
ADD COLUMN cancellation_status ENUM('ACTIVE', 'CANCELLED', 'REFUNDED') DEFAULT 'ACTIVE',
ADD COLUMN cancellation_date TIMESTAMP NULL,
ADD COLUMN cancellation_reason TEXT NULL,
ADD COLUMN refund_amount DECIMAL(10, 2) DEFAULT 0.00,
ADD COLUMN refund_status ENUM('PENDING', 'PROCESSED', 'FAILED') NULL,
ADD COLUMN refund_transaction_id VARCHAR(100) NULL;

-- Create cancellation_policy table for dynamic cancellation rules
CREATE TABLE IF NOT EXISTS cancellation_policy (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hours_before_departure INT NOT NULL,
    cancellation_charge_percentage DECIMAL(5, 2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default cancellation policy
INSERT INTO cancellation_policy (hours_before_departure, cancellation_charge_percentage, description) VALUES
(48, 10.00, 'More than 48 hours before departure - 10% cancellation charge'),
(24, 25.00, '24-48 hours before departure - 25% cancellation charge'),
(12, 50.00, '12-24 hours before departure - 50% cancellation charge'),
(4, 75.00, '4-12 hours before departure - 75% cancellation charge'),
(0, 100.00, 'Less than 4 hours before departure - No refund');

-- Create cancellation_log table for audit trail
CREATE TABLE IF NOT EXISTS cancellation_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bookID VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    original_fare DECIMAL(10, 2) NOT NULL,
    cancellation_charge DECIMAL(10, 2) NOT NULL,
    refund_amount DECIMAL(10, 2) NOT NULL,
    cancellation_reason TEXT,
    cancelled_by VARCHAR(100) NOT NULL,
    cancelled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bookID) REFERENCES userBooking(bookID)
);