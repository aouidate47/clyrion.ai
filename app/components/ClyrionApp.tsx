        {recentConversationsOpen && <div className="cl-recent" id="cl-recent-list">
          {!sessionId && messages.length === 0 && <div className="cl-recent-empty">No chats yet</div>}
          <button type="button" onClick={() => openDemoConversation(DEMO_CONVERSATIONS.gettingStarted)}>Getting started with Clyrion</button>
          <button type="button" onClick={() => openDemoConversation(DEMO_CONVERSATIONS.projectIdeas)}>New project ideas</button>
          <button type="button" onClick={() => openDemoConversation(DEMO_CONVERSATIONS.research)}>Research and analysis</button>
        </div>}
        <div className="cl-side-bottom">
          <div className="cl-account-wrap">
            <Link href="/my-account" className="cl-profile" aria-label="My profile" title="My profile" onClick={() => setMobileOpen(false)}>
              <span className="cl-avatar" aria-hidden="true">U</span>
              <span>
                <b>My profile</b>
                <small>Account settings</small>
              </span>
            </Link>
          </div>
        </div>
      </aside>