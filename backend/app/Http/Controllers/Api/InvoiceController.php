<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Invoice;
use App\Models\Student;
use App\Http\Requests\StoreInvoiceRequest;
use App\Http\Requests\UpdateInvoiceRequest;
use App\Http\Resources\InvoiceResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class InvoiceController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $invoices = Invoice::with(['student.user'])->get();
        return response()->json([
            'status' => 'success',
            'data' => InvoiceResource::collection($invoices)
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreInvoiceRequest $request): JsonResponse
    {
        $validated = $request->validated();

        return DB::transaction(function () use ($validated) {
            // 1. Create Invoice
            $invoiceData = collect($validated)->except('items')->toArray();
            $invoiceData['created_by'] = auth()->id();
            $invoice = Invoice::create($invoiceData);

            // 2. Create Invoice Items
            foreach ($validated['items'] as $item) {
                $invoice->items()->create($item);
            }

            return response()->json([
                'status' => 'success',
                'message' => 'Facture créée avec succès',
                'data' => new InvoiceResource($invoice->load('items'))
            ], 201);
        });
    }

    /**
     * Display the specified resource.
     */
    public function show(Invoice $invoice): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => new InvoiceResource($invoice->load(['student.user', 'items', 'payments']))
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateInvoiceRequest $request, Invoice $invoice): JsonResponse
    {
        $invoice->update($request->validated());
        return response()->json([
            'status' => 'success',
            'message' => 'Facture mise à jour avec succès',
            'data' => new InvoiceResource($invoice)
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Invoice $invoice): JsonResponse
    {
        $invoice->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Facture supprimée avec succès'
        ]);
    }

    /**
     * Get student invoices.
     */
    public function studentInvoices(Student $student): JsonResponse
    {
        $invoices = $student->invoices()->with('items')->get();
        return response()->json([
            'status' => 'success',
            'data' => InvoiceResource::collection($invoices)
        ]);
    }

    /**
     * Mark invoice as paid.
     */
    public function markPaid(Invoice $invoice): JsonResponse
    {
        $invoice->update([
            'status' => 'paid',
            'paid_amount' => $invoice->total_amount
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Facture marquée comme payée'
        ]);
    }
}
