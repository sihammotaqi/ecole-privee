<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Payment;
use App\Models\Invoice;
use App\Models\Student;
use App\Http\Requests\StorePaymentRequest;
use App\Http\Requests\UpdatePaymentRequest;
use App\Http\Resources\PaymentResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class PaymentController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $payments = Payment::with(['student.user', 'invoice'])->get();
        return response()->json([
            'status' => 'success',
            'data' => PaymentResource::collection($payments)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StorePaymentRequest $request): JsonResponse
    {
        $validated = $request->validated();

        return DB::transaction(function () use ($validated) {
            $validated['received_by'] = auth()->id();
            $payment = Payment::create($validated);

            // If linked to an invoice, update the invoice paid amount
            if (isset($validated['invoice_id'])) {
                $invoice = Invoice::find($validated['invoice_id']);
                $invoice->increment('paid_amount', $validated['amount']);

                if ($invoice->paid_amount >= $invoice->total_amount) {
                    $invoice->update(['status' => 'paid']);
                } elseif ($invoice->paid_amount > 0) {
                    $invoice->update(['status' => 'partially_paid']);
                }
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Paiement enregistré avec succès',
                'data' => new PaymentResource($payment->load(['student.user', 'invoice']))
            ], 201);
        });
    }

    /**
     * Display the specified resource.
     */
    public function show(Payment $payment): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => new PaymentResource($payment->load(['student.user', 'invoice', 'receivedBy']))
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdatePaymentRequest $request, Payment $payment): JsonResponse
    {
        $payment->update($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Paiement mis à jour avec succès',
            'data' => new PaymentResource($payment)
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Payment $payment): JsonResponse
    {
        return DB::transaction(function () use ($payment) {
            // Revert invoice amount if linked
            if ($payment->invoice_id) {
                $invoice = Invoice::find($payment->invoice_id);
                $invoice->decrement('paid_amount', $payment->amount);

                if ($invoice->paid_amount <= 0) {
                    $invoice->update(['status' => 'unpaid']);
                } elseif ($invoice->paid_amount < $invoice->total_amount) {
                    $invoice->update(['status' => 'partially_paid']);
                }
            }

            $payment->delete();
            return response()->json([
                'status' => 'success',
                'message' => 'Paiement supprimé avec succès'
            ]);
        });
    }

    /**
     * Get student payments.
     */
    public function studentPayments(Student $student): JsonResponse
    {
        $payments = $student->payments()->get();
        return response()->json([
            'status' => 'success',
            'data' => PaymentResource::collection($payments)
        ]);
    }

    /**
     * Confirm a payment.
     */
    public function confirm(Payment $payment): JsonResponse
    {
        $payment->update(['status' => 'completed']);
        return response()->json([
            'status' => 'success',
            'message' => 'Paiement confirmé'
        ]);
    }

    /**
     * Cancel a payment.
     */
    public function cancel(Payment $payment): JsonResponse
    {
        return DB::transaction(function () use ($payment) {
            if ($payment->invoice_id) {
                $invoice = Invoice::find($payment->invoice_id);
                $invoice->decrement('paid_amount', $payment->amount);
                // Update status logic
            }

            $payment->update(['status' => 'cancelled']);
            return response()->json([
                'status' => 'success',
                'message' => 'Paiement annulé'
            ]);
        });
    }
}
