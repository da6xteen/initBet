module initbet::treasury {
    use std::signer;
    use initia_std::fungible_asset::Metadata;
    use initia_std::primary_fungible_store;
    use initia_std::object::{Self, Object};

    struct Treasury has key {
        owner: address,
    }

    const E_NOT_OWNER: u64 = 1;

    fun get_init_metadata(): Object<Metadata> {
        object::address_to_object<Metadata>(@initia_std)
    }

    public entry fun initialize(owner: &signer) {
        move_to(owner, Treasury {
            owner: signer::address_of(owner),
        });
    }

    public entry fun withdraw(
        owner: &signer,
        amount: u64,
        recipient: address,
    ) acquires Treasury {
        let treasury = borrow_global<Treasury>(signer::address_of(owner));
        assert!(signer::address_of(owner) == treasury.owner, E_NOT_OWNER);
        let metadata = get_init_metadata();
        let fa = primary_fungible_store::withdraw(owner, metadata, amount);
        primary_fungible_store::deposit(recipient, fa);
    }
}