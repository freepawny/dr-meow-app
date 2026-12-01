# Blueprint: Feature Test (`tests/Feature/`)

> **Aturan Kunci:** Gunakan `RefreshDatabase`, uji seluruh skenario HTTP (`200`, `201`, `401` tanpa/salah token, `404`, `422`), dan jalankan suite sesuai *Verification Gate* di [`../../AGENTS.md`](../../AGENTS.md).

```php
<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class EntityApiTest extends TestCase
{
    use RefreshDatabase;

    private function createJwtHeaders(): array
    {
        $user = User::create([
            'name' => 'Test Operator',
            'email' => 'operator@example.test',
            'password' => Hash::make('secret123'),
        ]);

        /** @var string $token */
        $token = auth('api')->login($user);

        return ['Authorization' => 'Bearer '.$token];
    }

    public function test_protected_endpoint_rejects_unauthenticated_request(): void
    {
        $this->getJson('/api/v1/entities')
            ->assertStatus(401)
            ->assertJsonPath('success', false);
    }

    public function test_store_valid_returns_201_when_authenticated(): void
    {
        $headers = $this->createJwtHeaders();

        $this->withHeaders($headers)
            ->postJson('/api/v1/entities', [
                'name' => 'Sample Entity',
                'category' => 'alpha',
            ])
            ->assertStatus(201)
            ->assertJsonPath('success', true);
    }

    public function test_store_invalid_returns_422_with_errors_map(): void
    {
        $headers = $this->createJwtHeaders();

        $this->withHeaders($headers)
            ->postJson('/api/v1/entities', [])
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors' => ['name']]);
    }

    public function test_show_missing_returns_404(): void
    {
        $headers = $this->createJwtHeaders();

        $this->withHeaders($headers)
            ->getJson('/api/v1/entities/non-existent')
            ->assertStatus(404)
            ->assertJsonPath('success', false);
    }
}
```
