<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use PHPOpenSourceSaver\JWTAuth\JWTGuard;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $customer = Customer::create([
            'customer_id' => 'CUS-'.strtoupper(Str::random(8)),
            'name' => $validated['name'],
            'phone_number' => $validated['phone'],
            'email' => $validated['email'],
            'schedule' => now()->toIso8601String(),
            'address' => $validated['address'],
            'preference_notification' => (bool) ($validated['preference_notification'] ?? true),
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => 'customer',
            'branch_id' => null,
            'customer_id' => $customer->customer_id,
            'is_active' => true,
        ]);

        /** @var JWTGuard $guard */
        $guard = auth('api');
        $token = $guard->login($user);

        return response()->json([
            'success' => true,
            'message' => 'Registrasi Berhasil',
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => $guard->factory()->getTTL() * 60,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'branch_id' => $user->branch_id,
                'customer_id' => $user->customer_id,
            ],
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        /** @var JWTGuard $guard */
        $guard = auth('api');

        if (! $token = $guard->attempt($credentials)) {
            return response()->json([
                'success' => false,
                'message' => 'Email atau password Invalid',
                'data' => null,
                'errors' => [],
            ], 401);
        }

        /** @var User $user */
        $user = $guard->user();

        return response()->json([
            'success' => true,
            'message' => 'Login Berhasil',
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => $guard->factory()->getTTL() * 60,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role ?? 'customer',
                'branch_id' => $user->branch_id,
                'customer_id' => $user->customer_id,
            ],
        ], 200);
    }

    public function me(): JsonResponse
    {
        /** @var JWTGuard $guard */
        $guard = auth('api');

        return $this->success($guard->user(), 'Authenticated user retrieved successfully');
    }

    public function logout(): JsonResponse
    {
        /** @var JWTGuard $guard */
        $guard = auth('api');
        $guard->logout();

        return $this->success(null, 'Successfully logged out');
    }
}
