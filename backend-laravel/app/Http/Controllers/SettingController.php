<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class SettingController extends Controller
{
    // Publik: diambil oleh Navbar, Beranda, Halaman Pembayaran QRIS & Pengaturan Admin
    public function index()
    {
        $setting = Setting::first();

        if (! $setting) {
            $setting = Setting::create([
                'site_name' => 'Perkopian',
                'logo_path' => null,
                'qris_path' => null,
                'hero_title' => 'Kopi segar untuk setiap momen santai.',
                'hero_subtitle' => 'Fokus pada tujuanmu, biar kami yang siapkan kopinya.',
                'contact_title' => 'Ada pertanyaan atau mau pesan banyak?',
                'contact_whatsapp' => '6281234567890',
                'contact_instagram' => '@perkopian.mks',
            ]);
        }

        return response()->json([
            'data' => [
                'id' => $setting->id,
                'site_name' => $setting->site_name,
                'logo' => $setting->logo_path ? '/storage/' . $setting->logo_path : null,
                'qris' => $setting->qris_path ? '/storage/' . $setting->qris_path : null,
                'hero_title' => $setting->hero_title ?: 'Kopi segar untuk setiap momen santai.',
                'hero_subtitle' => $setting->hero_subtitle ?: 'Fokus pada tujuanmu, biar kami yang siapkan kopinya.',
                'contact_title' => $setting->contact_title ?: 'Ada pertanyaan atau mau pesan banyak?',
                'contact_whatsapp' => $setting->contact_whatsapp ?: '6281234567890',
                'contact_instagram' => $setting->contact_instagram ?: '@perkopian.mks',
            ],
        ]);
    }

    // Admin: update nama brand, logo, barcode QRIS, teks hero & kontak WA/IG
    public function updateLogo(Request $request)
    {
        $validated = $request->validate([
            'site_name' => ['nullable', 'string', 'max:100'],
            'logo' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,svg', 'max:5120'],
            'qris' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'hero_title' => ['nullable', 'string', 'max:200'],
            'hero_subtitle' => ['nullable', 'string', 'max:300'],
            'contact_title' => ['nullable', 'string', 'max:255'],
            'contact_whatsapp' => ['nullable', 'string', 'max:30'],
            'contact_instagram' => ['nullable', 'string', 'max:100'],
        ]);

        $setting = Setting::first() ?? new Setting([
            'site_name' => 'Perkopian',
        ]);

        if ($request->filled('site_name')) {
            $setting->site_name = $validated['site_name'];
        }

        if ($request->has('hero_title')) {
            $setting->hero_title = $validated['hero_title'];
        }

        if ($request->has('hero_subtitle')) {
            $setting->hero_subtitle = $validated['hero_subtitle'];
        }

        if ($request->has('contact_title')) {
            $setting->contact_title = $validated['contact_title'];
        }

        if ($request->has('contact_whatsapp')) {
            $setting->contact_whatsapp = $validated['contact_whatsapp'];
        }

        if ($request->has('contact_instagram')) {
            $setting->contact_instagram = $validated['contact_instagram'];
        }

        if ($request->hasFile('logo')) {
            if ($setting->logo_path && Storage::disk('public')->exists($setting->logo_path)) {
                Storage::disk('public')->delete($setting->logo_path);
            }

            $path = $request->file('logo')->store('logos', 'public');
            $setting->logo_path = $path;
        }

        if ($request->hasFile('qris')) {
            if ($setting->qris_path && Storage::disk('public')->exists($setting->qris_path)) {
                Storage::disk('public')->delete($setting->qris_path);
            }

            $qrisPath = $request->file('qris')->store('qris', 'public');
            $setting->qris_path = $qrisPath;
        }

        $setting->save();

        return response()->json([
            'message' => 'Pengaturan berhasil disimpan.',
            'data' => [
                'id' => $setting->id,
                'site_name' => $setting->site_name,
                'logo' => $setting->logo_path ? '/storage/' . $setting->logo_path : null,
                'qris' => $setting->qris_path ? '/storage/' . $setting->qris_path : null,
                'hero_title' => $setting->hero_title ?: 'Kopi segar untuk setiap momen santai.',
                'hero_subtitle' => $setting->hero_subtitle ?: 'Fokus pada tujuanmu, biar kami yang siapkan kopinya.',
                'contact_title' => $setting->contact_title ?: 'Ada pertanyaan atau mau pesan banyak?',
                'contact_whatsapp' => $setting->contact_whatsapp ?: '6281234567890',
                'contact_instagram' => $setting->contact_instagram ?: '@perkopian.mks',
            ],
        ]);
    }
}