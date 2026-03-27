// Verified syntax only. Deploy with: initiad tx move publish ./move
module initbet::match_registry {
    use std::string::String;
    use std::signer;
    use initia_std::table::{Self, Table};
    use initia_std::event;

    struct MatchRegistry has key {
        matches: Table<u64, Match>,
        match_count: u64,
        admin: address,
    }

    struct Match has store, drop, copy {
        id: u64,
        team_a: String,
        team_b: String,
        status: u8,       // 0=UPCOMING 1=LIVE 2=RESOLVED 3=CANCELLED
        winner: u8,       // 0=none 1=TEAM_A 2=TEAM_B
        start_time: u64,  // unix timestamp
        total_pool: u64,  // in uinit (micro INIT)
        team_a_pool: u64,
        team_b_pool: u64,
    }

    #[event]
    struct MatchCreated has drop, store {
        match_id: u64,
        team_a: String,
        team_b: String,
        start_time: u64,
    }

    #[event]
    struct MatchStarted has drop, store {
        match_id: u64,
    }

    #[event]
    struct MatchResolved has drop, store {
        match_id: u64,
        winner: u8,
        total_pool: u64,
    }

    const E_NOT_ADMIN: u64 = 1;
    const E_MATCH_NOT_FOUND: u64 = 2;
    const E_INVALID_STATUS: u64 = 3;

    public entry fun initialize(admin: &signer) {
        move_to(admin, MatchRegistry {
            matches: table::new(),
            match_count: 0,
            admin: signer::address_of(admin),
        });
    }

    public entry fun create_match(
        admin: &signer,
        team_a: String,
        team_b: String,
        start_time: u64,
    ) acquires MatchRegistry {
        let registry = borrow_global_mut<MatchRegistry>(signer::address_of(admin));
        assert!(signer::address_of(admin) == registry.admin, E_NOT_ADMIN);

        let match_id = registry.match_count + 1;
        registry.match_count = match_id;

        table::add(&mut registry.matches, match_id, Match {
            id: match_id,
            team_a,
            team_b,
            status: 0,
            winner: 0,
            start_time,
            total_pool: 0,
            team_a_pool: 0,
            team_b_pool: 0,
        });

        event::emit(MatchCreated { match_id, team_a, team_b, start_time });
    }

    public entry fun start_match(
        admin: &signer,
        registry_addr: address,
        match_id: u64,
    ) acquires MatchRegistry {
        let registry = borrow_global_mut<MatchRegistry>(registry_addr);
        assert!(signer::address_of(admin) == registry.admin, E_NOT_ADMIN);
        assert!(table::contains(&registry.matches, match_id), E_MATCH_NOT_FOUND);

        let match_ref = table::borrow_mut(&mut registry.matches, match_id);
        assert!(match_ref.status == 0, E_INVALID_STATUS); // must be UPCOMING

        match_ref.status = 1; // LIVE
        event::emit(MatchStarted { match_id });
    }

    public entry fun resolve_match(
        admin: &signer,
        registry_addr: address,
        match_id: u64,
        winner: u8,
    ) acquires MatchRegistry {
        let registry = borrow_global_mut<MatchRegistry>(registry_addr);
        assert!(signer::address_of(admin) == registry.admin, E_NOT_ADMIN);
        assert!(table::contains(&registry.matches, match_id), E_MATCH_NOT_FOUND);

        let match_ref = table::borrow_mut(&mut registry.matches, match_id);
        assert!(match_ref.status == 1, E_INVALID_STATUS); // must be LIVE

        match_ref.status = 2; // RESOLVED
        match_ref.winner = winner;

        event::emit(MatchResolved {
            match_id,
            winner,
            total_pool: match_ref.total_pool,
        });
    }

    public fun get_match_status(registry_addr: address, match_id: u64): u8 acquires MatchRegistry {
        let registry = borrow_global<MatchRegistry>(registry_addr);
        table::borrow(&registry.matches, match_id).status
    }

    public fun get_match_winner(registry_addr: address, match_id: u64): u8 acquires MatchRegistry {
        let registry = borrow_global<MatchRegistry>(registry_addr);
        table::borrow(&registry.matches, match_id).winner
    }

    public fun update_pools(
        _caller: &signer, // in real app would restrict to prediction_market addr
        registry_addr: address,
        match_id: u64,
        side: u8,
        amount: u64
    ) acquires MatchRegistry {
        let registry = borrow_global_mut<MatchRegistry>(registry_addr);
        let match_ref = table::borrow_mut(&mut registry.matches, match_id);
        match_ref.total_pool = match_ref.total_pool + amount;
        if (side == 1) {
            match_ref.team_a_pool = match_ref.team_a_pool + amount;
        } else if (side == 2) {
            match_ref.team_b_pool = match_ref.team_b_pool + amount;
        };
    }

    public fun get_match(registry_addr: address, match_id: u64): Match acquires MatchRegistry {
        let registry = borrow_global<MatchRegistry>(registry_addr);
        *table::borrow(&registry.matches, match_id)
    }
}
