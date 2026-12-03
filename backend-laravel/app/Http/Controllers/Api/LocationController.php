<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Spot;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    // Publik: mengambil semua lokasi kedai & CFD
    public function index()
    {
        if (Spot::count() === 0) {
            Spot::create([
                'name' => 'Perkopian Main Spot',
                'address' => 'Jl. Perintis Kemerdekaan, Kota Makassar',
                'hours' => '08:00 - 23:00 WITA',
                'open_days' => 'Rabu, Kamis, Jumat',
                'is_open' => true,
                'notes' => 'Tersedia area indoor ber-AC dan outdoor.',
            ]);
        }

        $spots = Spot::orderBy('id')->get();

        return response()->json([
            'data' => $spots,
        ]);
    }

    // Kompatibilitas lama jika ada halaman lain yang memanggil /location tunggal
    public function show()
    {
        $spot = Spot::where('is_open', true)->first() ?? Spot::first();

        return response()->json([
            'data' => $spot,
        ]);
    }

    // Admin: tambah lokasi baru (misal Spot CFD Pagi)
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'address' => ['required', 'string', 'max:500'],
            'hours' => ['required', 'string', 'max:150'],
            'open_days' => ['nullable', 'string', 'max:200'],
            'is_open' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:50'],
            'maps_url' => ['nullable', 'string', 'max:500'],
            'latitude' => ['nullable', 'numeric'],
            'longitude' => ['nullable', 'numeric'],
        ]);

        $validated['is_open'] = (bool) ($validated['is_open'] ?? true);

        $spot = Spot::create($validated);

        return response()->json([
            'message' => 'Lokasi baru berhasil ditambahkan.',
            'data' => $spot,
        ], 201);
    }

    // Admin: update lokasi berdasarkan ID
    public function updateSpot(Request $request, Spot $spot)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'address' => ['required', 'string', 'max:500'],
            'hours' => ['required', 'string', 'max:150'],
            'open_days' => ['nullable', 'string', 'max:200'],
            'is_open' => ['nullable', 'boolean'],
            'notes' => ['nullable', 'string', 'max:500'],
            'phone' => ['nullable', 'string', 'max:50'],
            'maps_url' => ['nullable', 'string', 'max:500'],
            'latitude' => ['nullable', 'numeric'],
            'longitude' => ['nullable', 'numeric'],
        ]);

        $spot->update($validated);

        return response()->json([
            'message' => 'Lokasi & jadwal operasional berhasil diperbarui.',
            'data' => $spot,
        ]);
    }

    // Admin: ubah cepat status Buka / Tutup per lokasi
    public function toggleStatus(Spot $spot)
    {
        $spot->is_open = ! $spot->is_open;
        $spot->save();

        return response()->json([
            'message' => 'Status lokasi diperbarui.',
            'data' => $spot,
        ]);
    }

    // Admin: hapus lokasi
    public function destroy(Spot $spot)
    {
        $spot->delete();

        return response()->json([
            'message' => 'Lokasi berhasil dihapus.',
        ]);
    }
}