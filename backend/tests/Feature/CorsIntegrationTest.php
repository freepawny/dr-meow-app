<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class CorsIntegrationTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::create([
            'name' => 'Admin DR MEOWW',
            'email' => 'admin@drmeow.test',
            'password' => Hash::make('password123'),
        ]);
    }

    public function test_cors_preflight_allows_configured_frontend_origin(): void
    {
        $response = $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'Authorization, Content-Type',
        ])->options('/api/v1/services');

        $response->assertStatus(204);
        $response->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }

    public function test_cors_allows_localhost_3000_origin_on_api_requests(): void
    {
        $response = $this->withHeaders([
            'Origin' => 'http://localhost:3000',
            'Accept' => 'application/json',
        ])->getJson('/api/v1/health');

        $response->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:3000');
    }

    public function test_cors_does_not_allow_untrusted_origin(): void
    {
        $response = $this->withHeaders([
            'Origin' => 'http://evil.example.com',
            'Accept' => 'application/json',
        ])->getJson('/api/v1/health');

        $response->assertOk();
        $this->assertNotEquals(
            'http://evil.example.com',
            $response->headers->get('Access-Control-Allow-Origin'),
        );
    }

    public function test_cross_origin_jwt_login_and_full_crud_integration(): void
    {
        Storage::fake('public');
        $origin = 'http://localhost:5173';

        // 1. Unauthenticated cross-origin request returns 401 JSON with CORS header
        $this->withHeaders([
            'Origin' => $origin,
            'Accept' => 'application/json',
        ])->getJson('/api/v1/services')
            ->assertStatus(401)
            ->assertHeader('Access-Control-Allow-Origin', $origin);

        // 2. Cross-origin Login -> JWT token
        $loginResponse = $this->withHeaders([
            'Origin' => $origin,
            'Accept' => 'application/json',
        ])->postJson('/api/login', [
            'email' => $this->admin->email,
            'password' => 'password123',
        ]);

        $loginResponse->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', $origin)
            ->assertJsonStructure(['access_token', 'token_type']);

        $token = (string) $loginResponse->json('access_token');

        // 3. Cross-origin POST (Create with FormData image) -> 201 Created
        $createResponse = $this->withHeaders([
            'Origin' => $origin,
            'Authorization' => "Bearer {$token}",
            'Accept' => 'application/json',
        ])->post('/api/v1/services', [
            'name' => 'CORS Integrated Spa',
            'category' => 'grooming',
            'price' => 75000,
            'image' => UploadedFile::fake()->image('spa.jpg', 300, 300),
        ]);

        $createResponse->assertStatus(201)
            ->assertHeader('Access-Control-Allow-Origin', $origin)
            ->assertJsonPath('success', true);

        $serviceId = (string) $createResponse->json('data.id');

        // 4. Cross-origin GET -> 200 OK
        $this->withHeaders([
            'Origin' => $origin,
            'Authorization' => "Bearer {$token}",
            'Accept' => 'application/json',
        ])->getJson('/api/v1/services')
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', $origin)
            ->assertJsonFragment(['id' => $serviceId]);

        // 5. Cross-origin PUT via _method=PUT -> 200 OK
        $this->withHeaders([
            'Origin' => $origin,
            'Authorization' => "Bearer {$token}",
            'Accept' => 'application/json',
        ])->post("/api/v1/services/{$serviceId}", [
            '_method' => 'PUT',
            'name' => 'CORS Integrated Spa Updated',
            'category' => 'clinic',
            'price' => 85000,
        ])->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', $origin)
            ->assertJsonPath('data.name', 'CORS Integrated Spa Updated');

        // 6. Cross-origin DELETE -> 200 OK
        $this->withHeaders([
            'Origin' => $origin,
            'Authorization' => "Bearer {$token}",
            'Accept' => 'application/json',
        ])->deleteJson("/api/v1/services/{$serviceId}")
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', $origin);
    }
}
