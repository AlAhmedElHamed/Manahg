const passport = require('passport');
// Commented out OAuth strategies for development
// const GoogleStrategy = require('passport-google-oauth20').Strategy;
// const FacebookStrategy = require('passport-facebook').Strategy;
const User = require('../models/user.model');

// Function that initializes passport strategies
module.exports = function(passport) {
  // Serialize user into the session
  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  // Deserialize user from the session
  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });

  // Commented out OAuth strategies for development
  /*
  // Google OAuth Strategy
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: '/api/auth/google/callback',
        proxy: true
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user already exists
          const existingUser = await User.findOne({ googleId: profile.id });
          
          if (existingUser) {
            return done(null, existingUser);
          }
          
          // Check if user exists with the same email
          const userWithEmail = await User.findOne({ email: profile.emails[0].value });
          
          if (userWithEmail) {
            // Link Google account to existing user
            userWithEmail.googleId = profile.id;
            userWithEmail.isVerified = true; // Auto-verify since Google has verified the email
            
            if (!userWithEmail.profilePicture && profile.photos && profile.photos.length > 0) {
              userWithEmail.profilePicture = profile.photos[0].value;
            }
            
            await userWithEmail.save();
            return done(null, userWithEmail);
          }
          
          // Create new user
          const newUser = new User({
            name: profile.displayName,
            email: profile.emails[0].value,
            googleId: profile.id,
            isVerified: true, // Auto-verify since Google has verified the email
            profilePicture: profile.photos && profile.photos.length > 0 ? profile.photos[0].value : null
          });
          
          await newUser.save();
          done(null, newUser);
        } catch (error) {
          done(error, null);
        }
      }
    )
  );

  // Facebook OAuth Strategy
  passport.use(
    new FacebookStrategy(
      {
        clientID: process.env.FACEBOOK_APP_ID,
        clientSecret: process.env.FACEBOOK_APP_SECRET,
        callbackURL: '/api/auth/facebook/callback',
        profileFields: ['id', 'displayName', 'photos', 'email'],
        proxy: true
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Check if user already exists
          const existingUser = await User.findOne({ facebookId: profile.id });
          
          if (existingUser) {
            return done(null, existingUser);
          }
          
          // Check if user exists with the same email
          if (profile.emails && profile.emails.length > 0) {
            const userWithEmail = await User.findOne({ email: profile.emails[0].value });
            
            if (userWithEmail) {
              // Link Facebook account to existing user
              userWithEmail.facebookId = profile.id;
              userWithEmail.isVerified = true; // Auto-verify since Facebook has verified the email
              
              if (!userWithEmail.profilePicture && profile.photos && profile.photos.length > 0) {
                userWithEmail.profilePicture = profile.photos[0].value;
              }
              
              await userWithEmail.save();
              return done(null, userWithEmail);
            }
          }
          
          // Create new user
          const newUser = new User({
            name: profile.displayName,
            email: profile.emails && profile.emails.length > 0 ? profile.emails[0].value : `${profile.id}@facebook.com`,
            facebookId: profile.id,
            isVerified: true, // Auto-verify since Facebook has verified the identity
            profilePicture: profile.photos && profile.photos.length > 0 ? profile.photos[0].value : null
          });
          
          await newUser.save();
          done(null, newUser);
        } catch (error) {
          done(error, null);
        }
      }
    )
  );
  */

  console.log('Passport configuration loaded (OAuth strategies disabled for development)');
}
