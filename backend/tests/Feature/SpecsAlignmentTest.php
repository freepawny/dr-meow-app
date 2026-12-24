<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\Cat;
use App\Models\Customer;
use App\Models\Service;
use App\Models\User;
use Database\Seeders\BranchSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SpecsAlignmentTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private string $token;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(BranchSeeder::class);

        $this->admin = User::create([
            'name' => 'Admin DR MEOWW',
            'email' => 'admin@drmeow.test',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'branch_id' => 'sukun',
            'is_active' => true,
        ]);

        /** @var string $token */
        $token = auth('api')->login($this->admin);
        $this->token = $token;
    }

    public function test_public_catalog_endpoints_return_active_services_and_branches_without_token(): void
    {
        Service::create([
            'id' => 'hair-skin',
            'name' => 'Hair & Skin',
            'category' => 'grooming',
            'base_price' => 55000,
            'is_active' => true,
        ]);

        Service::create([
            'id' => 'hidden-service',
            'name' => 'Hidden Service',
            'category' => 'grooming',
            'base_price' => 50000,
            'is_active' => false,
        ]);

        Branch::create([
            'branch_id' => 'inactive-branch',
            'name' => 'Cabang Nonaktif',
            'code' => 'OFF',
            'address' => 'Malang',
            'whatsapp_number' => '080000000',
            'is_active' => false,
        ]);

        $this->getJson('/api/v1/public/services')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonFragment(['id' => 'hair-skin'])
            ->assertJsonMissing(['id' => 'hidden-service']);

        $this->getJson('/api/v1/public/branches')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonFragment(['branch_id' => 'sukun'])
            ->assertJsonFragment(['branch_id' => 'pakis'])
            ->assertJsonMissing(['branch_id' => 'inactive-branch']);
    }

    public function test_login_returns_user_role_and_branch_metadata(): void
    {
        $this->postJson('/api/login', [
            'email' => $this->admin->email,
            'password' => 'password123',
        ])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('user.email', 'admin@drmeow.test')
            ->assertJsonPath('user.role', 'admin')
            ->assertJsonPath('user.branch_id', 'sukun')
            ->assertJsonStructure([
                'success',
                'message',
                'access_token',
                'token_type',
                'expires_in',
                'user' => ['id', 'name', 'email', 'role', 'branch_id', 'customer_id'],
            ]);
    }

    public function test_service_store_supports_catsitter_and_requires_image_on_create(): void
    {
        Storage::fake('public');

        $this->withToken($this->token)
            ->postJson('/api/v1/services', [
                'name' => 'Cat Sitter Lebaran',
                'category' => 'catsitter',
                'price' => 35000,
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['errors' => ['image']]);

        $this->withToken($this->token)
            ->postJson('/api/v1/services', [
                'name' => 'Cat Sitter Lebaran',
                'category' => 'catsitter',
                'price' => 35000,
                'image' => UploadedFile::fake()->image('catsitter.jpg', 300, 300),
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.category', 'catsitter');
    }

    public function test_reservation_accepts_valid_branch_and_schedule_and_rejects_invalid_branch(): void
    {
        Service::create([
            'id' => 'complete',
            'name' => 'Komplit',
            'category' => 'grooming',
            'base_price' => 55000,
            'is_active' => true,
        ]);

        Customer::create([
            'customer_id' => 'CUS-ALIGN-1',
            'name' => 'Budi',
            'phone_number' => '08123456789',
            'schedule' => '2026-12-10T10:00:00',
            'address' => 'Sukun, Malang',
        ]);

        Cat::create([
            'cat_id' => 'CAT-ALIGN-1',
            'customer_id' => 'CUS-ALIGN-1',
            'name' => 'Milo',
            'weight' => 3.0,
            'breeds' => 'Domestik',
            'tempramen' => 'Normal',
        ]);

        $this->withToken($this->token)
            ->postJson('/api/v1/reservations', [
                'branch_id' => 'unknown-branch',
                'service_id' => 'complete',
                'customer_id' => 'CUS-ALIGN-1',
                'cat_id' => 'CAT-ALIGN-1',
                'service_method' => 'Drop-off',
                'scheduled_at' => '2026-12-10 10:00:00',
            ])
            ->assertStatus(422)
            ->assertJsonStructure(['errors' => ['branch_id']]);

        $this->withToken($this->token)
            ->postJson('/api/v1/reservations', [
                'branch_id' => 'sukun',
                'service_id' => 'complete',
                'customer_id' => 'CUS-ALIGN-1',
                'cat_id' => 'CAT-ALIGN-1',
                'service_method' => 'Drop-off',
                'scheduled_at' => '2026-12-10 10:00:00',
            ])
            ->assertStatus(201)
            ->assertJsonPath('data.branch_id', 'sukun');
    }

    public function test_register_creates_customer_and_user_and_returns_jwt_201(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Nadia Pelanggan',
            'phone' => '081234567890',
            'email' => 'nadia.register@drmeow.test',
            'address' => 'Jl. Soekarno Hatta No. 15, Malang',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
            'preference_notification' => true,
        ])
            ->assertStatus(201)
            ->assertJsonPath('success', true)
            ->assertJsonPath('user.role', 'customer')
            ->assertJsonPath('user.email', 'nadia.register@drmeow.test')
            ->assertJsonStructure(['access_token', 'token_type', 'expires_in', 'user' => ['id', 'customer_id', 'role']]);

        $this->assertDatabaseHas('customers', ['email' => 'nadia.register@drmeow.test']);
        $this->assertDatabaseHas('users', ['email' => 'nadia.register@drmeow.test', 'role' => 'customer']);
    }

    public function test_register_with_invalid_payload_returns_422(): void
    {
        $this->postJson('/api/register', [
            'name' => '',
            'email' => 'not-an-email',
            'password' => '123',
            'password_confirmation' => '456',
        ])
            ->assertStatus(422)
            ->assertJsonPath('success', false)
            ->assertJsonStructure(['errors' => ['name', 'phone', 'email', 'address', 'password']]);
    }
}
