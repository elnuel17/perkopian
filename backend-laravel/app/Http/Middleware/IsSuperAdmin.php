<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class IsSuperAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user() || $request->user()->role !== 'super_admin') {
            return response()->json([
                'message' => 'Akses ditolak. Hanya Admin Utama Perkopian yang memiliki hak akses ini.',
            ], 403);
        }

        return $next($request);
    }
}