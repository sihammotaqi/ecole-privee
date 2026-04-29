<?php

namespace App\Services;

use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Payment;
use App\Models\Student;

class InvoiceService
{
    /**
     * Generate monthly invoices for a list of students based on fee types.
     */
    public function generateMonthlyInvoices(array $studentIds, array $feeTypeIds, string $dueDate, int $creatorId): int
    {
        $students = Student::whereIn('id', $studentIds)->get();
        $feeTypes = \App\Models\FeeType::whereIn('id', $feeTypeIds)->get();
        
        $count = 0;

        foreach ($students as $student) {
            $totalAmount = $feeTypes->sum('amount');
            $invoiceNumber = 'INV-' . date('Ymd') . '-' . str_pad($student->id, 4, '0', STR_PAD_LEFT) . rand(10, 99);

            $invoice = Invoice::create([
                'student_id' => $student->id,
                'invoice_number' => $invoiceNumber,
                'total_amount' => $totalAmount,
                'paid_amount' => 0,
                'due_date' => $dueDate,
                'status' => 'draft',
                'created_by' => $creatorId,
            ]);

            foreach ($feeTypes as $fee) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'description' => $fee->name,
                    'quantity' => 1,
                    'unit_price' => $fee->amount,
                    'total_price' => $fee->amount,
                ]);
            }

            $count++;
        }

        return $count;
    }

    /**
     * Process a payment and update the corresponding invoice.
     */
    public function processPayment(Invoice $invoice, float $amount, string $method, int $receiverId, ?string $reference = null): Payment
    {
        $payment = Payment::create([
            'student_id' => $invoice->student_id,
            'invoice_id' => $invoice->id,
            'amount' => $amount,
            'payment_method' => $method,
            'payment_date' => now()->format('Y-m-d'),
            'reference_number' => $reference,
            'description' => 'Règlement facture ' . $invoice->invoice_number,
            'received_by' => $receiverId,
            'status' => 'completed',
        ]);

        $this->recalculateInvoiceStatus($invoice);

        return $payment;
    }

    /**
     * Recalculate invoice status based on total payments.
     */
    public function recalculateInvoiceStatus(Invoice $invoice): void
    {
        $paidAmount = $invoice->payments()->where('status', 'completed')->sum('amount');
        $invoice->paid_amount = $paidAmount;

        if ($paidAmount >= $invoice->total_amount) {
            $invoice->status = 'paid';
        } elseif ($invoice->due_date < now()->format('Y-m-d') && $paidAmount < $invoice->total_amount) {
            $invoice->status = 'overdue';
        } elseif ($paidAmount > 0) {
            $invoice->status = 'sent'; // Partially paid, sent is fine
        }

        $invoice->save();
    }
}
