<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\Service;
use Illuminate\Http\JsonResponse;

class PublicCatalogController extends Controller
{
    /**
     * Return all active DR. MEOWW branches for public display.
     */
    public function branches(): JsonResponse
    {
        $branches = Branch::query()
            ->where('is_active', true)
            ->orderBy('branch_id')
            ->get();

        return $this->success($branches, 'Public branches retrieved successfully');
    }

    /**
     * Return all active services for public catalog display.
     */
    public function services(): JsonResponse
    {
        $services = Service::query()
            ->where('is_active', true)
            ->get();

        return $this->success($services, 'Public services retrieved successfully');
    }
}
