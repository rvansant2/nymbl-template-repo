/**
 * Authentication System Usage Examples
 *
 * This file demonstrates how to use the authentication system.
 * Run this file with: npx tsx auth/example.ts
 */

import { authenticate, verify, register, validatePassword } from "./index";

async function demonstrateAuth() {
  console.log("🔐 Authentication System Demo");
  console.log("================================\n");

  // 1. Password validation
  console.log("1. Password Validation:");
  console.log(`   "password123" is valid: ${validatePassword("password123")}`); // false
  console.log(
    `   "SecurePass123!" is valid: ${validatePassword("SecurePass123!")}`
  ); // true
  console.log();

  // 2. User registration
  console.log("2. User Registration:");
  try {
    const registrationResult = await register({
      email: `demo-${Date.now()}@example.com`,
      password: "SecurePass123!",
    });

    if (registrationResult.success) {
      console.log("   ✅ User registered successfully");
      console.log(`   📧 Email: ${registrationResult.user?.email}`);
      console.log(`   🆔 User ID: ${registrationResult.user?.id}`);
      console.log(
        `   🎫 Token: ${registrationResult.token?.substring(0, 50)}...`
      );

      // 3. Token verification
      console.log("\n3. Token Verification:");
      const verifyResult = await verify(registrationResult.token);

      if (verifyResult.valid) {
        console.log("   ✅ Token is valid");
        console.log(`   👤 User: ${verifyResult.user?.email}`);
      } else {
        console.log("   ❌ Token is invalid");
      }

      // 4. User authentication (login)
      console.log("\n4. User Authentication:");
      const authResult = await authenticate(
        registrationResult.user!.email,
        "SecurePass123!"
      );

      if (authResult.success) {
        console.log("   ✅ Authentication successful");
        console.log(
          `   🎫 New token: ${authResult.token?.substring(0, 50)}...`
        );
      } else {
        console.log("   ❌ Authentication failed");
      }
    } else {
      console.log("   ❌ Registration failed:", registrationResult.error);
    }
  } catch (error) {
    console.log("   ❌ Demo error:", error);
  }

  console.log("\n🎉 Demo completed!");
}

// Run the demo if this file is executed directly
if (require.main === module) {
  demonstrateAuth().catch(console.error);
}
