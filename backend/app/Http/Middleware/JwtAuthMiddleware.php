<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use PHPOpenSourceSaver\JWTAuth\Exceptions\JWTException;
use PHPOpenSourceSaver\JWTAuth\Exceptions\TokenExpiredException;
use PHPOpenSourceSaver\JWTAuth\Exceptions\TokenInvalidException;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use Symfony\Component\HttpFoundation\Response;

class JwtAuthMiddleware
{
    /**
     * Authenticate the incoming request using a JWT Bearer token.
     */
    public function handle(Request $request, Closure $next): Response
    {
        try {
            $user = JWTAuth::parseToken()->authenticate();

            if (! $user) {
                return response()->json([
                    'message' => 'User not found for the provided token.',
                ], 401);
            }

            auth('api')->setUser($user);
            $request->setUserResolver(fn () => $user);
        } catch (TokenExpiredException) {
            return response()->json([
                'message' => 'Token has expired.',
            ], 401);
        } catch (TokenInvalidException) {
            return response()->json([
                'message' => 'Token is invalid.',
            ], 401);
        } catch (JWTException) {
            return response()->json([
                'message' => 'Authorization token is missing or could not be parsed.',
            ], 401);
        }

        return $next($request);
    }
}
