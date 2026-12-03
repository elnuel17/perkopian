<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('spots', function (Blueprint $table) {
            if (!Schema::hasColumn('spots', 'hours')) {
                $table->string('hours')->nullable()->default('08:00 - 23:00 WITA');
            }
            if (!Schema::hasColumn('spots', 'is_open')) {
                $table->boolean('is_open')->default(true);
            }
        });
    }

    public function down(): void
    {
        Schema::table('spots', function (Blueprint $table) {
            $table->dropColumn(['hours', 'is_open']);
        });
    }
};