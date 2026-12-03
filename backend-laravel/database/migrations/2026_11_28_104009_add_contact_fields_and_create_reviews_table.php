<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('settings', function (Blueprint $table) {
            if (!Schema::hasColumn('settings', 'contact_title')) {
                $table->string('contact_title')->nullable()->after('hero_subtitle');
            }
            if (!Schema::hasColumn('settings', 'contact_whatsapp')) {
                $table->string('contact_whatsapp')->nullable()->after('contact_title');
            }
            if (!Schema::hasColumn('settings', 'contact_instagram')) {
                $table->string('contact_instagram')->nullable()->after('contact_whatsapp');
            }
        });

        if (!Schema::hasTable('reviews')) {
            Schema::create('reviews', function (Blueprint $table) {
                $table->id();
                $table->string('name', 100);
                $table->unsignedTinyInteger('rating')->default(5);
                $table->text('comment');
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::table('settings', function (Blueprint $table) {
            foreach (['contact_title', 'contact_whatsapp', 'contact_instagram'] as $col) {
                if (Schema::hasColumn('settings', $col)) {
                    $table->dropColumn($col);
                }
            }
        });

        Schema::dropIfExists('reviews');
    }
};