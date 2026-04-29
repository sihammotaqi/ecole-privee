<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Add invoice_id and status columns to payments table.
     */
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->foreignId('invoice_id')
                ->nullable()
                ->after('student_id')
                ->constrained('invoices')
                ->nullOnDelete();

            $table->enum('status', ['pending', 'completed', 'cancelled', 'refunded'])
                ->default('completed')
                ->after('received_by');
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign(['invoice_id']);
            $table->dropColumn(['invoice_id', 'status']);
        });
    }
};
