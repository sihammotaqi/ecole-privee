<?php

namespace Database\Seeders;

use App\Models\FeeType;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Payment;
use App\Models\Student;
use App\Models\User;
use Illuminate\Database\Seeder;

class FinanceSeeder extends Seeder
{
    public function run(): void
    {
        $academicYear = config('school.academic_year', '2025-2026');
        $adminUser    = User::where('email', 'admin@ecole.com')->first();
        $accountant   = User::where('email', 'accountant@ecole.com')->first();
        $receivedBy   = $accountant ?? $adminUser;

        // ─── 1. Fee Types ────────────────────────────────────────────────────
        $feeTypesData = [
            ['name' => 'Frais d\'inscription',   'description' => 'Frais d\'inscription annuelle',        'amount' => 2500.00, 'is_recurring' => false, 'frequency' => null],
            ['name' => 'Frais de scolarité',      'description' => 'Frais mensuels de scolarité',          'amount' => 1800.00, 'is_recurring' => true,  'frequency' => 'monthly'],
            ['name' => 'Frais de transport',      'description' => 'Abonnement transport scolaire',         'amount' => 400.00,  'is_recurring' => true,  'frequency' => 'monthly'],
            ['name' => 'Frais de cantine',        'description' => 'Abonnement déjeuner à la cantine',    'amount' => 350.00,  'is_recurring' => true,  'frequency' => 'monthly'],
            ['name' => 'Fournitures scolaires',   'description' => 'Matériel et manuels scolaires',        'amount' => 600.00,  'is_recurring' => false, 'frequency' => null],
            ['name' => 'Activités parascolaires', 'description' => 'Clubs sportifs et artistiques',        'amount' => 250.00,  'is_recurring' => true,  'frequency' => 'monthly'],
        ];

        foreach ($feeTypesData as $fee) {
            FeeType::firstOrCreate(['name' => $fee['name']], $fee);
        }

        // ─── 2. Invoices & Payments ──────────────────────────────────────────
        $students   = Student::all();
        $invoiceNum = 1;
        $invoiceCount = 0;
        $paymentCount = 0;

        $statuses = ['paid', 'paid', 'paid', 'sent', 'overdue', 'draft']; // 50% paid, etc.

        foreach ($students as $student) {
            $status  = $statuses[$invoiceNum % count($statuses)];
            $total   = rand(2000, 5000) + (rand(0, 99) / 100);
            $dueDate = now()->addDays(rand(-30, 90));

            $invoice = Invoice::firstOrCreate(
                ['invoice_number' => 'INV-' . str_pad($invoiceNum, 5, '0', STR_PAD_LEFT)],
                [
                    'student_id'     => $student->id,
                    'total_amount'   => $total,
                    'paid_amount'    => in_array($status, ['paid']) ? $total : (in_array($status, ['sent']) ? $total * 0.5 : 0),
                    'due_date'       => $dueDate->format('Y-m-d'),
                    'status'         => $status,
                    'created_by'     => $adminUser?->id ?? 1,
                ]
            );

            // Invoice items
            InvoiceItem::firstOrCreate(
                ['invoice_id' => $invoice->id, 'description' => 'Frais de scolarité ' . $academicYear],
                [
                    'quantity'    => 1,
                    'unit_price'  => $total * 0.7,
                    'total_price' => $total * 0.7,
                ]
            );
            InvoiceItem::firstOrCreate(
                ['invoice_id' => $invoice->id, 'description' => 'Frais d\'inscription'],
                [
                    'quantity'    => 1,
                    'unit_price'  => $total * 0.3,
                    'total_price' => $total * 0.3,
                ]
            );

            // Add a payment if invoice is paid or partially paid
            if (in_array($status, ['paid', 'sent'])) {
                $paymentAmount = $status === 'paid' ? $total : $total * 0.5;
                $methods       = ['cash', 'check', 'bank_transfer', 'mobile_payment'];

                Payment::firstOrCreate(
                    ['reference_number' => 'PAY-' . str_pad($invoiceNum, 5, '0', STR_PAD_LEFT)],
                    [
                        'student_id'       => $student->id,
                        'invoice_id'       => $invoice->id,
                        'amount'           => $paymentAmount,
                        'payment_method'   => $methods[$invoiceNum % count($methods)],
                        'payment_date'     => now()->subDays(rand(1, 60))->format('Y-m-d'),
                        'description'      => 'Règlement facture ' . $invoice->invoice_number,
                        'received_by'      => $receivedBy?->id ?? 1,
                        'status'           => 'completed',
                    ]
                );
                $paymentCount++;
            }

            $invoiceNum++;
            $invoiceCount++;
        }

        $this->command->info("  ✓ Factures créées: {$invoiceCount}, Paiements: {$paymentCount}");
    }
}
