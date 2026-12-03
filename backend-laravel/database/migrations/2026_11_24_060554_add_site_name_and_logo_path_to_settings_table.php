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
        Schema::table('settings', function (Blueprint $table) {
            if (!Schema::hasColumn('settings', 'site_name')) {
                $table->string('site_name')->default('Perkopian')->after('id');
            }
            if (!Schema::hasColumn('settings', 'logo_path')) {
                $table->string('logo_path')->nullable()->after('site_name');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('settings', function (Blueprint $table) {
            $table->dropColumn(['site_name', 'logo_path']);
        });
    }
};