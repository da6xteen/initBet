module initbet::prediction_market {
    use std::signer;
    use initia_std::fungible_asset::Metadata;
    use initia_std::primary_fungible_store;
    use initia_std::object::{Self, Object};
    use initia_std::table::{Self, Table};
    use initia_std::event;

    struct Market has key {
        bets: Table<u64, Bet>,
        bet_count: u64,
        fee_bps: u64,
    }

    struct Bet has store, drop, copy {
        id: u64,
        bettor: address,
        match_id: u64,
        side: u8,
        amount: u64,
        potential_win: u64,
        claimed: bool,
    }

    #[event]
    struct BetPlaced has drop, store {
        bet_id: u64,
        bettor: address,
        match_id: u64,
        side: u8,
        amount: u64,
    }

    #[event]
    struct WinningsClaimed has drop, store {
        bet_id: u64,
        bettor: address,
        amount: u64,
    }

    const E_INVALID_SIDE: u64 = 1;
    const E_ZERO_AMOUNT: u64 = 2;
    const E_BET_NOT_FOUND: u64 = 3;
    const E_NOT_WINNER: u64 = 4;
    const E_ALREADY_CLAIMED: u64 = 5;

    fun get_init_metadata(): Object<Metadata> {
        object::address_to_object<Metadata>(@initia_std)
    }

    public entry fun initialize(admin: &signer, fee_bps: u64) {
        move_to(admin, Market {
            bets: table::new(),
            bet_count: 0,
            fee_bps,
        });
    }

    public entry fun place_bet(
        bettor: &signer,
        market_addr: address,
        match_id: u64,
        side: u8,
        amount: u64,
    ) acquires Market {
        assert!(amount > 0, E_ZERO_AMOUNT);
        assert!(side == 1 || side == 2, E_INVALID_SIDE);

        let metadata = get_init_metadata();
        let fa = primary_fungible_store::withdraw(bettor, metadata, amount);
        primary_fungible_store::deposit(market_addr, fa);

        let market = borrow_global_mut<Market>(market_addr);
        let bet_id = market.bet_count + 1;
        market.bet_count = bet_id;

        let fee = amount * market.fee_bps / 10000;
        let potential_win = amount * 2 - fee;

        table::add(&mut market.bets, bet_id, Bet {
            id: bet_id,
            bettor: signer::address_of(bettor),
            match_id,
            side,
            amount,
            potential_win,
            claimed: false,
        });

        event::emit(BetPlaced {
            bet_id,
            bettor: signer::address_of(bettor),
            match_id,
            side,
            amount,
        });
    }

    public entry fun claim_winnings(
        market_signer: &signer,
        bettor_addr: address,
        bet_id: u64,
        winner_side: u8,
    ) acquires Market {
        let market_addr = signer::address_of(market_signer);
        let market = borrow_global_mut<Market>(market_addr);
        assert!(table::contains(&market.bets, bet_id), E_BET_NOT_FOUND);

        let bet = table::borrow_mut(&mut market.bets, bet_id);
        assert!(bet.bettor == bettor_addr, E_NOT_WINNER);
        assert!(!bet.claimed, E_ALREADY_CLAIMED);
        assert!(winner_side == bet.side, E_NOT_WINNER);

        bet.claimed = true;
        let payout = bet.potential_win;

        let metadata = get_init_metadata();
        let fa = primary_fungible_store::withdraw(market_signer, metadata, payout);
        primary_fungible_store::deposit(bettor_addr, fa);

        event::emit(WinningsClaimed {
            bet_id,
            bettor: bettor_addr,
            amount: payout,
        });
    }
}