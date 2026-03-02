const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback'
  },
  async (_accessToken, _refreshToken, profile, done) => {
    try {
      // Try to find by googleId first
      let user = await User.findOne({ googleId: profile.id });

      if (!user) {
        // Try to merge with an existing local account that has the same email
        const email = profile.emails?.[0]?.value?.toLowerCase();
        user = email ? await User.findOne({ email }) : null;

        if (user) {
          // Merge Google credentials into existing account
          user.googleId = profile.id;
          user.provider = 'google';
          if (!user.avatar) user.avatar = profile.photos?.[0]?.value || '';
          await user.save();
        } else {
          // Create brand-new user
          user = await User.create({
            googleId: profile.id,
            name: profile.displayName || 'Google User',
            email: profile.emails?.[0]?.value || '',
            avatar: profile.photos?.[0]?.value || '',
            provider: 'google'
            // password intentionally omitted — Google users don't need one
          });
        }
      }

      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }
));

// Minimal session serialization — only the ID is stored in the session cookie
passport.serializeUser((user, done) => done(null, user._id.toString()));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id).select('-password');
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = passport;
