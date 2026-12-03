<?php

use App\Models\Spot;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        $tableName = (new Spot())->getTable();

        Schema::table($tableName, function (Blueprint $table) {
            $table->string('open_days')->nullable()->after('hours');
        });
    }

    public function down(): void
    {
        $tableName = (new Spot())->getTable();

        Schema::table($tableName, function (Blueprint $table) {
            $table->dropColumn('open_days');
        });
    }
};