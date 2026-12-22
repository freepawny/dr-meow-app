<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class JwtAuthTest extends TestCase
{
    use RefreshDatabase;

    private function createTestUser(): User
    {
        return User::create([
            'name' => 'Admin DR MEOWW',
            'email' => 'admin@drmeow.test',
            'password' => Hash::make('password123'),
        ]);
    }

    public function test_login_with_valid_credentials_returns_jwt_token(): void
    {
        $this->createTestUser();

        $this->postJson('/api/login', [
            'email' => 'admin@drmeow.test',
            'password' => 'password123',
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('token_type', 'bearer')
            ->assertJsonStructure(['success', 'message', 'access_token', 'token_type', 'expires_in']);
    }

    public function test_login_with_invalid_credentials_returns_401(): void
    {
        $this->createTestUser();

        $this->postJson('/api/login', [
            'email' => 'admin@drmeow.test',
            'password' => 'wrong-password',
        ])
            ->assertStatus(401)
            ->assertJsonPath('success', false);
    }

    public function test_login_with_invalid_payload_returns_422(): void
    {
        $this->postJson('/api/login', [
            'email' => 'not-an-email',
            'password' => '',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_protected_endpoint_without_token_returns_401_json(): void
    {
        $this->getJson('/api/v1/services')
            ->assertStatus(401)
            ->assertJson([
                'success' => false,
                'message' => 'Unauthorized',
                'data' => null,
                'errors' => [],
            ]);
    }

    public function test_protected_endpoint_with_invalid_token_returns_401_json(): void
    {
        $this->withToken('invalid.jwt.token')
            ->getJson('/api/v1/services')
            ->assertStatus(401)
            ->assertJson([
                'success' => false,
                'message' => 'Unauthorized',
                'data' => null,
                'errors' => [],
            ]);
    }

    public function test_protected_endpoints_with_valid_token_return_200(): void
    {
        $user = $this->createTestUser();

        /** @var string $token */
        $token = auth('api')->login($user);

        $this->withToken($token)
            ->getJson('/api/v1/me')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.email', 'admin@drmeow.test');

        $this->withToken($token)
            ->getJson('/api/v1/services')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_logout_with_valid_token_succeeds(): void
    {
        $user = $this->createTestUser();

        /** @var string $token */
        $token = auth('api')->login($user);

        $this->withToken($token)
            ->postJson('/api/v1/logout')
            ->assertOk()
            ->assertJsonPath('success', true);
    }

    public function test_public_health_endpoint_accessible_without_token(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk();
    }
}
