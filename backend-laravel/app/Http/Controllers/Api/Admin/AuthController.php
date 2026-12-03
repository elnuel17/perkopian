<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ], [
            'email.unique' => 'Email ini sudah terdaftar sebagai admin.',
            'password.min' => 'Password minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ]);

        User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'admin',
            'is_verified' => false, // Wajib diverifikasi oleh admin@perkopian.id
        ]);

        return response()->json([
            'message' => 'Pendaftaran berhasil! Akun Anda menunggu verifikasi dari Admin Utama Perkopian.',
        ], 201);
    }

    public function login(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Email atau password admin tidak sesuai.'],
            ]);
        }

        // Cek apakah akun sudah diverifikasi
        if (! $user->is_verified) {
            throw ValidationException::withMessages([
                'email' => ['Akun Anda belum diverifikasi oleh Admin Utama Perkopian.'],
            ]);
        }

        $token = $user->createToken('admin-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }

    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ], [
            'password.min' => 'Password minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ]);

        $user = User::where('email', $request->email)->first();

        if (! $user) {
            throw ValidationException::withMessages([
                'email' => ['Email admin tidak ditemukan.'],
            ]);
        }

        $user->password = Hash::make($request->password);
        $user->save();

        return response()->json([
            'message' => 'Password berhasil diperbarui. Silakan login kembali.',
        ]);
    }

    public function me(Request $request)
    {
        return response()->json(['user' => $request->user()]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Berhasil logout.']);
    }

    // --- KHUSUS SUPER ADMIN (admin@perkopian.id) ---

    public function listAdmins()
    {
        $admins = User::where('role', 'admin')
            ->select('id', 'name', 'email', 'role', 'is_verified', 'created_at')
            ->orderBy('is_verified', 'asc') // Yang belum diverifikasi tampil paling atas
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['admins' => $admins]);
    }

    public function verifyAdmin($id)
    {
        $admin = User::where('role', 'admin')->findOrFail($id);
        $admin->is_verified = true;
        $admin->save();

        return response()->json([
            'message' => "Akun admin {$admin->name} berhasil diverifikasi.",
            'admin' => $admin,
        ]);
    }

    public function resetUserPassword(Request $request, $id)
    {
        $request->validate([
            'password' => ['required', 'string', 'min:6'],
        ], [
            'password.min' => 'Password baru minimal 6 karakter.',
        ]);

        $admin = User::where('role', 'admin')->findOrFail($id);
        $admin->password = Hash::make($request->password);
        $admin->save();

        // Hapus token lama agar admin tersebut wajib login ulang dengan password baru
        $admin->tokens()->delete();

        return response()->json([
            'message' => "Password untuk {$admin->name} berhasil diubah.",
        ]);
    }

    public function deleteAdmin($id)
    {
        $admin = User::where('role', 'admin')->findOrFail($id);
        $admin->delete();

        return response()->json([
            'message' => "Akun admin {$admin->name} berhasil dihapus/ditolak.",
        ]);
    }
}