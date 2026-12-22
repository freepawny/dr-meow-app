<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('branches', function (Blueprint $table): void {
            $table->string('branch_id')->primary();
            $table->string('name');
            $table->string('code')->unique();
            $table->text('address');
            $table->string('whatsapp_number');
            $table->string('open_time', 10)->default('08:00');
            $table->string('close_time', 10)->default('17:00');
            $table->integer('weekday_quota')->default(30);
            $table->integer('weekend_quota')->default(40);
            $table->json('closed_days_grooming')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->string('role')->default('customer')->after('password');
            $table->string('branch_id')->nullable()->after('role');
            $table->string('customer_id')->nullable()->after('branch_id');
            $table->boolean('is_active')->default(true)->after('customer_id');
        });

        Schema::table('reservations', function (Blueprint $table): void {
            $table->string('branch_id')->nullable()->after('reservation_id');
            $table->dateTime('scheduled_at')->nullable()->after('cat_id');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('reservations', function (Blueprint $table): void {
            $table->dropColumn(['branch_id', 'scheduled_at']);
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['role', 'branch_id', 'customer_id', 'is_active']);
        });

        Schema::dropIfExists('branches');
    }
};
