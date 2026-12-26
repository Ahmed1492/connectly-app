# Connectly — full end-to-end browser test

Run on 2026-12-25 against `npm run dev` (http://localhost:3000), Next 15.3.9, Clerk 6.39.12, in Chromium via Playwright.
Two users, each in their own browser session: **Alice** (`e2e_alice_1225`) and **Bob** (`e2e_bob_1225`).
Both are Clerk test accounts (`<name>+clerk_test@example.com`, verification code `424242`, works only on the Clerk development instance).
Everything the test created is prefixed `[E2E TEST]`.

Window size matters: the profile actions (Follow, Message, Block, Edit Profile) only show at 1024 px wide or more, and the navbar search at 1280 px or more. Steps 5.4 onwards ran at 1600 × 1000.

Result: **55 checks: 45 pass, 8 fail, 2 work with caveats (⚠️).** The failures are listed under [Bugs found](#bugs-found).

## Scenario and results

### 1. Signed-out access
| # | Step | Expected | Result |
|---|------|----------|--------|
| 1.1 | Open `/` signed out | Redirect to `/sign-in` | ✅ |
| 1.2 | Open `/friends`, `/messages`, `/notifications`, `/profile/x`, `/settings`, `/search`, `/groups`, `/events`, `/marketplace`, `/videos`, `/stories`, `/post/1` | Each redirects to `/sign-in` | ✅ all 12 |
| 1.3 | Open `/sign-up` | Sign-up form | ✅ |
| 1.4 | Open `/does-not-exist` | 404 page | ✅ |

### 2. Sign up (Alice)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 2.1 | Fill username, email, password, Continue | Email verification step | ✅ |
| 2.2 | Enter code `424242` | Signed in, sent to `/`, empty feed | ✅ |
| 2.3 | Browser console | No app errors | ✅ (only Cloudflare Turnstile noise) |

### 3. Posts (Alice)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 3.1 | Write text, click Post | Post appears at top of feed, box clears | ✅ |
| 3.2 | Like the post | Count 0 → 1, button shows "Unlike" | ✅ |
| 3.3 | Reload | Count still 1, button still shows liked | ❌ count is 1 but button shows "Like" (bug 1) |
| 3.4 | Open comments, add a comment | Comment appears, counter goes to 1 | ⚠️ comment appears, counter stays 0 until reload |
| 3.5 | Reload | Comments 1 | ✅ |
| 3.6 | ⋯ → Edit, change text, Save Changes | New text shown | ✅ |

### 4. Profile and settings (Alice)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 4.1 | Open own profile | Name, 1 post, counts | ✅ |
| 4.2 | Open `/settings` | Settings page | ✅ (toggles are UI only, not wired to data) |

### 5. Second user, search, follow request (Bob)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 5.1 | Sign up Bob in a separate session | Signed in, empty feed (Alice's post hidden: not following) | ✅ |
| 5.2 | `/search?q=e2e_alice` | Alice in results | ✅ |
| 5.3 | Open Alice's profile in a narrow window (under 1024 px) | Follow / Message / Block buttons | ❌ not shown; also missing on phones (bug 4) |
| 5.4 | At 1600 px, click "+ Follow" | Button → "Request Sent", survives reload | ✅ |

### 6. Accept request, notifications (Alice)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 6.1 | `/notifications` | "e2e_bob_1225 sent you a friend request" | ✅ |
| 6.2 | Home → Friend requests → Accept | Request disappears | ✅ |
| 6.3 | Alice's profile counts | 1 Follower, 0 Following | ❌ shows 0 Followers, 1 Following (bug 2) |

### 7. Feed, like, comment across users (Bob)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 7.1 | Alice's profile | "✓ Following" | ✅ |
| 7.2 | Bob's home feed | Alice's post now visible | ✅ |
| 7.3 | Like + comment on Alice's post, reload | 2 likes, 2 comments | ✅ |

### 8. Messages
| # | Step | Expected | Result |
|---|------|----------|--------|
| 8.1 | Bob: Alice's profile → Message | Opens `/messages?conv=…` with Alice | ✅ |
| 8.2 | Bob sends a message | Shown, box clears, survives reload | ✅ |
| 8.3 | Alice: `/notifications` | message, comment, like, friend request (newest first) | ✅ |
| 8.4 | Alice opens the conversation, replies | Bob's message shown, reply sent | ✅ |
| 8.5 | Bob's open chat, no reload, 6 s | Alice's reply appears | ⚠️ only after reload (no live updates, see notes) |
| 8.6 | Bob: `/notifications` | "accepted your friend request" + "sent you a message" | ✅ |

### 9. Edit profile (Bob)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 9.1 | Own profile shows "Edit Profile" | Button present | ✅ |
| 9.2 | Change name, surname, bio, city, website; Save (no new cover) | Saved, shown after reload | ❌ "Something went wrong" (bug 3) |

### 10. Block, unblock, unfollow (Bob → Alice)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 10.1 | Block User | Button → "Unblock User", survives reload | ✅ |
| 10.2 | Alice opens Bob's profile | Hidden from her | ✅ 404 |
| 10.3 | Bob still follows Alice / sees her posts / can message | Blocking should cut these | ❌ all still work (bug 5) |
| 10.4 | Unblock, then click "✓ Following" | Unfollowed; Alice's post leaves Bob's feed | ✅ |

### 11. Decline request
| # | Step | Expected | Result |
|---|------|----------|--------|
| 11.1 | Bob follows again → "Request Sent" | | ✅ |
| 11.2 | Alice clicks Decline | Request gone, survives reload | ✅ |
| 11.3 | Bob reloads Alice's profile | "+ Follow" again | ✅ |

### 12. Images (Bob, uploads to Cloudinary)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 12.1 | Post with text + photo | Upload 200, post shows the image | ✅ |
| 12.2 | Add Story with a photo | Upload 200, story in the stories bar | ✅ |
| 12.3 | Click the story | Story viewer opens | ✅ |
| 12.4 | ⋯ → Delete on the photo post | Post gone after reload | ✅ |

### 13. Comments, post page, share (Alice)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 13.1 | Delete own comment | Comments 2 → 1 | ✅ |
| 13.2 | Share | Copies a link or opens share options | ❌ does nothing (bug 6) |
| 13.3 | `/post/8` | Post page | ✅ |
| 13.4 | `/post/99999999` | 404 | ✅ |
| 13.5 | `/post/abc` | 404 | ❌ server exception (bug 7) |
| 13.6 | `/profile/no_such_user` | 404 | ✅ |

### 14. Sign out and back in (Alice)
| # | Step | Expected | Result |
|---|------|----------|--------|
| 14.1 | User menu → Sign out | Back to `/sign-in` | ✅ |
| 14.2 | Open `/messages` signed out | Redirect to `/sign-in` | ✅ |
| 14.3 | Sign in with username + password | Signed in, returned to `/messages` | ✅ |

### 15. Other pages and mobile
| # | Step | Expected | Result |
|---|------|----------|--------|
| 15.1 | `/groups`, `/events`, `/marketplace`, `/videos`, `/stories`, `/friends`, `/search` | Load without errors | ✅ all 7 |
| 15.2 | Home at 390 × 844 (phone) | Fits the screen | ❌ post box overflows, Post button cut off (bug 8) |

## Bugs found

| # | Severity | Bug | Where | Cause |
|---|----------|-----|-------|-------|
| 3 | **High** | Saving profile edits always fails unless a new cover photo is uploaded | `src/components/rightMenue/UpdateUser.jsx:120`, `src/lib/actions.ts:185` | `coverUrl` starts as `null`; `z.string().optional()` rejects `null` |
| 2 | **High** | Follower and Following counts are swapped everywhere `_count` is used (profile, left-menu card) | `prisma/schema.prisma` (`User.followers` / `followings` relations) | `User.followers` is paired with `Follower.follower` / `followerId`, which means "people this user follows". The lists in the popup are correct; only the counts are swapped |
| 1 | Medium | Your own likes show as not liked after every reload; clicking again tries to like twice | `src/components/feed/PostInteractions.jsx:8-11` | `isLiked` is set once from `useAuth().userId`, which is still undefined on the first render. Pass the server's `userId` in as a prop instead |
| 4 | Medium | On phones and tablets (under 1024 px) there is no way to follow, message, block or edit a profile, and no user search under 1280 px | `src/app/profile/[username]/page.jsx:111` (`hidden lg:block`), `src/components/SearchUsers.jsx:70` (`hidden xl:block`) | The right-hand panel and the search box are hidden at smaller widths, and the mobile menu offers neither |
| 5 | Medium | Blocking only hides the blocker's profile and posts pages. Follows stay, the blocker keeps seeing the other user's posts, and both can still message each other | `src/lib/actions.ts` `switchBlock`, `sendMessage`, `getOrCreateConversation` | No block checks outside the profile and post pages |
| 7 | Low | `/post/<not a number>` crashes the server instead of a 404 | `src/app/post/[postId]/page.jsx:15` | `parseInt("abc")` is `NaN` and goes straight to Prisma |
| 8 | Low | On phones the post box is wider than the screen, the Post button is cut off and the page scrolls sideways | `src/components/AddPost.jsx` | Layout overflow at 390 px |
| 6 | Low | Share button does nothing | `src/components/feed/PostInteractions.jsx:69-74` | No click handler |

Also seen, not counted as failures:
- After adding a comment the comment counter stays at 0 until reload.
- Chat has no live updates (no polling or sockets), so new messages show up only after a reload. The notification bell polls every 30 s.
- Requests for missing static files (for example a missing `.png`) return 500 instead of 404, because Clerk's middleware skips static files and the 404 page's `Navbar` calls `auth()`.
- The mobile menu shows "🔑 Login" while signed in.
- The avatar's alt text in the navbar renders as "'s logo" (empty name).

## Fixes and re-test (2026-12-26)

All 8 bugs and the smaller issues are fixed. Each fix was re-tested in the browser with Alice and Bob against a copy of the app with the Prisma client regenerated.

| Bug | Fix | Re-test |
|-----|-----|---------|
| 1 Own likes look not liked | `PostCard` and `PostModal` pass the server's `userId` to `PostInteractions` | After reload: "Unlike, 2 likes" ✅ |
| 2 Follower counts swapped | `User.followers` / `followings` relation names swapped in `schema.prisma` (no DB change); `Stories.jsx` query rewritten to "my stories + people I follow" | Alice 1 Follower / 0 Following, Bob 0 / 1 ✅ |
| 3 Profile save fails | `updateProfile` leaves `cover` out when no new cover was uploaded | Saved and shown after reload ✅ |
| 3b *(found while re-testing)* Saved name wiped on next page load | `syncUser` now updates only the avatar; name and surname come from Clerk only when the user is created | Name still there after several page loads ✅ |
| 4 No profile actions or search on phones | About card (Follow / Message / Block / Edit Profile) shown under the profile header below 1024 px; search icon in the navbar below 1280 px; mobile menu rebuilt with real links, Login only when signed out | At 390 px: Follow / Message / Block, Edit Profile, search icon, 7 working menu links ✅ |
| 5 Blocking incomplete | Blocking deletes follows and requests both ways; follow, start-chat and send-message refuse when either side blocked; chat shows "Message not sent" | Follow removed, Message hidden, Alice's message refused and not saved, buttons don't flicker ✅ |
| 5b *(found while fixing)* Anyone could post into any conversation | `sendMessage` checks the sender is a participant | Covered by the same check |
| 6 `/post/abc` crashes | Non-numeric or out-of-range IDs return 404 | 404 page ✅ |
| 7 Composer overflows on phones | `min-w-0`, icon-only buttons below 640 px, Post button never shrinks | No sideways scroll, Post fully visible ✅ |
| 8 Share does nothing | Uses the share sheet when available, otherwise copies the post link and shows "Link copied" | Clipboard holds `/post/8` ✅ |
| Comment counter stale | Counter updates when you add or delete a comment | 1 → 2 immediately ✅ |
| No live chat | Chat refreshes every 5 s while the tab is visible, keeps your scroll position | Bob saw Alice's message after ~5 s with no reload ✅ |
| Missing files return 500 | Navbar renders a plain bar when Clerk auth isn't available | `/missing.png` → 404, real files still 200 ✅ |

Not fixed: the navbar avatar's alt text ("'s logo") comes from Clerk's `UserButton` and is not set by this app.

## Data the test left behind

- Clerk development instance: users `e2e_alice_1225` and `e2e_bob_1225`.
- Database: those two users, Alice's post (id 8) with 2 likes and 1 comment, one conversation with 2 messages, their notifications, Bob's story.
- Cloudinary: two 64 × 64 test images (`gsnp9iio8r4iob1jse9v`, `uer6iufqmb1t3mnzfuei`). The post using the first one was deleted; the image itself was not.
