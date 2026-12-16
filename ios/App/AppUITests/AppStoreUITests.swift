import XCTest
import UIKit

final class AppStoreUITests: XCTestCase {
    private let app = ProcessInfo.processInfo.environment["CHMURNIK_QA_APP_ID"] == "cloud.chmurnik.qa.v4.development"
        ? XCUIApplication(bundleIdentifier: "cloud.chmurnik.qa.v4.development") : XCUIApplication()

    override func setUpWithError() throws {
        continueAfterFailure = false
        #if targetEnvironment(macCatalyst)
        guard ProcessInfo.processInfo.environment["CHMURNIK_QA_APP_ID"] == "cloud.chmurnik.qa.v4.development" else {
            throw XCTSkip("Mac UI tests require the isolated QA plan; never launch the production app")
        }
        #else
        // A failed rotation test must not change the next test's starting layout.
        XCUIDevice.shared.orientation = .portrait
        #endif
        let bilingual = name.contains("BilingualStore")
        if bilingual {
            try XCTSkipUnless(ProcessInfo.processInfo.environment["CHMURNIK_QA_BILINGUAL"] == "1",
                              "Only for isolated bilingual QA devices")
        }
        app.launchArguments = bilingual
            ? ["-AppleLanguages", "(en)", "-AppleLocale", "en_US"]
            : ["-AppleLanguages", "(pl)", "-AppleLocale", "pl_PL"]
        app.launch()
        #if targetEnvironment(macCatalyst)
        app.activate()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 15))
        #endif
        waitForBundledUI()
        #if !targetEnvironment(macCatalyst)
        rotateTablet(landscape: false)
        #endif
        let skip = app.buttons[bilingual ? "Skip" : "Pomiń"].firstMatch
        if skip.exists {
            #if targetEnvironment(macCatalyst)
            tap(bilingual ? "Skip" : "Pomiń")
            #else
            skip.tap()
            #endif
        }
    }

    private func waitForBundledUI() {
        XCTAssertTrue(app.webViews.firstMatch.waitForExistence(timeout: 45))
        // On every cold start the WKWebView exists before the bundled interface is interactive.
        let labels = name.contains("BilingualStore") ? ["Skip", "Today", "Pomiń", "Dziś"] : ["Pomiń", "Dziś"]
        let initialControl = app.buttons.matching(NSPredicate(format: "label IN %@", labels)).firstMatch
        XCTAssertTrue(initialControl.waitForExistence(timeout: 45), "The bundled interface did not render")
    }

    override func tearDownWithError() throws {
        #if targetEnvironment(macCatalyst)
        if ProcessInfo.processInfo.environment["CHMURNIK_QA_APP_ID"] == "cloud.chmurnik.qa.v4.development" {
            app.terminate()
        }
        #endif
    }

    private func button(_ label: String) -> XCUIElement {
        let controls = app.descendants(matching: .any).matching(NSPredicate(
            format: "(elementType == %d OR elementType == %d) AND label == %@",
            XCUIElement.ElementType.button.rawValue,
            XCUIElement.ElementType.switch.rawValue, label
        ))
        return controls.allElementsBoundByIndex.first(where: { isActionable($0) }) ?? controls.firstMatch
    }

    private func isOnScreen(_ element: XCUIElement) -> Bool {
        let frame = element.frame
        #if targetEnvironment(macCatalyst)
        let viewport = app.windows["SceneWindow"].frame
        #else
        var viewport = app.frame
        let label = element.label
        // A partially visible lesson card must not be tapped through the fixed bottom navigation.
        if !["Dziś", "Moje niebo", "Wyprawy", "Atlas", "Warstwy"].contains(label) {
            let home = app.buttons["Dziś"].firstMatch
            if home.exists, home.frame.minY > viewport.midY {
                viewport.size.height = min(viewport.height, home.frame.minY - viewport.minY)
            }
        }
        // WKWebView reports the full AX frame even when the dialog clips its last row.
        if ["Sprawdź zdjęcie", "Otwórz Stratus w Atlasie"].contains(label) {
            let close = app.buttons["Zamknij"].firstMatch
            if close.exists {
                let top = close.frame.maxY + 10
                let bottom = app.frame.maxY - max(96, app.frame.height * 0.1)
                return !frame.isEmpty && frame.minY > top && frame.maxY < bottom
            }
        }
        if ["Bliżej", "Fragment", "Więcej kontekstu", "Sprawdź zaznaczony fragment", "Cofnij zmianę kadru",
            "Zmień rozmiar ramki: przeciągnij róg lub użyj strzałek"].contains(label) {
            // A WebKit control may have an AX frame beyond the clipped scrolling dialog.
            // Bring the whole control clear of the sticky heading and the bottom safe area.
            let close = app.buttons["Zamknij rozpoznawanie"].firstMatch
            if close.exists {
                let content = viewport.insetBy(dx: 0, dy: 44)
                    .intersection(CGRect(x: viewport.minX, y: close.frame.maxY + 8,
                                         width: viewport.width, height: viewport.height))
                return !frame.isEmpty && content.contains(frame)
            }
        }
        // A scrolled WKWebView link can still be behind the iPhone status bar.
        if element.elementType == .link && frame.minY < viewport.minY + 60 { return false }
        // Scroll single-line links fully into view before tapping near the screen edge.
        if element.elementType == .link && frame.height <= 44 {
            return !frame.isEmpty && viewport.insetBy(dx: 0, dy: 8).contains(frame)
        }
        #endif
        return !frame.isEmpty && !frame.isInfinite && viewport.insetBy(dx: 8, dy: 8)
            .contains(CGPoint(x: frame.midX, y: frame.midY))
    }

    private func isActionable(_ element: XCUIElement) -> Bool {
        // WebKit can throw while resolving isHittable even for an unobscured button.
        // Tap the settled visible frame instead; each flow asserts the resulting UI state.
        return isOnScreen(element) && element.isEnabled
    }

    private func tap(_ label: String, contains: Bool = false) {
        let element = contains
            ? app.buttons.matching(NSPredicate(format: "label CONTAINS %@", label)).firstMatch
            : button(label)
        tapElement(element, label: label)
    }

    // WebKit exposes aria-haspopup="dialog" as Other on some iOS versions.
    private func dialogTrigger(_ label: String) -> XCUIElement {
        app.webViews.firstMatch.descendants(matching: .any)
            .matching(NSPredicate(format: "label == %@", label)).firstMatch
    }

    private func openSection(_ label: String) {
        let more = dialogTrigger("Więcej")
        if more.exists { tapElement(more, label: "Więcej") }
        tap(label)
    }

    private func openLesson(_ title: String) {
        let link = app.links.matching(NSPredicate(format: "label CONTAINS %@", title)).firstMatch
        tapElement(link, label: title, maximumScrolls: 18)
    }

    private func tapElement(_ element: XCUIElement, label: String, maximumScrolls: Int = 8,
                            normalizedOffset: CGVector = CGVector(dx: 0.5, dy: 0.5)) {
        #if targetEnvironment(macCatalyst)
        app.activate()
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 15))
        #endif
        XCTAssertTrue(element.waitForExistence(timeout: 15), label)
        #if !targetEnvironment(macCatalyst)
        var lastSwipeUp: Bool?
        #endif
        for _ in 0..<maximumScrolls {
            // WebKit can fail the test when asked for an off-screen activation point.
            if isActionable(element) { break }
            #if targetEnvironment(macCatalyst)
            let window = app.windows["SceneWindow"]
            let bounds = window.frame
            let above = element.frame.midY < bounds.minY
            // A wide desktop window can put 84% of its width outside the centered modal.
            let x = (element.frame.midX - bounds.minX) / max(1, bounds.width)
            window.coordinate(withNormalizedOffset: CGVector(dx: x.isFinite ? min(0.9, max(0.1, x)) : 0.5, dy: 0.65))
                .scroll(byDeltaX: 0, deltaY: above ? 380 : -380)
            #else
            let close = app.buttons["Zamknij rozpoznawanie"].firstMatch
            if close.exists {
                // Avoid both the draggable crop and WebKit's right-hand scrollbar.
                let screen = app.frame
                let top = close.frame.maxY + 12, bottom = screen.maxY - 48
                let height = bottom - top
                let distance = min(height * 0.42, max(-height * 0.42, element.frame.midY - (top + bottom) / 2))
                let surface = app.buttons["Wskaż miejsce na zdjęciu; strzałki przesuwają wybór"].firstMatch
                let x = surface.exists ? max(screen.minX + 24, surface.frame.minX - 8) : close.frame.midX
                let y = top + height * (distance > 0 ? 0.75 : 0.25)
                let start = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x - screen.minX, dy: y - screen.minY))
                start.press(forDuration: 0.08, thenDragTo: start.withOffset(CGVector(dx: 0, dy: -distance)),
                            withVelocity: .slow, thenHoldForDuration: 0.15)
            } else {
                let swipeUp = element.frame.midY > app.frame.midY
                // A flick can take a whole lesson card from below the tabs to above the viewport.
                if let lastSwipeUp, lastSwipeUp != swipeUp {
                    centerByDragging(element)
                    break
                }
                lastSwipeUp = swipeUp
                if swipeUp { app.webViews.firstMatch.swipeUp() }
                else { app.webViews.firstMatch.swipeDown() }
            }
            #endif
        }
        XCTAssertTrue(isActionable(element), label)
        #if targetEnvironment(macCatalyst)
        element.coordinate(withNormalizedOffset: normalizedOffset).click()
        #else
        // WebKit's activation point can sit on a link's edge while scrolling settles.
        var previousFrame = CGRect.zero
        var stableSince: Date?
        let settled = XCTNSPredicateExpectation(predicate: NSPredicate { [self] _, _ in
            guard element.exists, isActionable(element) else {
                stableSince = nil
                return false
            }
            let frame = element.frame
            let movement = [frame.minX - previousFrame.minX, frame.minY - previousFrame.minY,
                            frame.maxX - previousFrame.maxX, frame.maxY - previousFrame.maxY]
            if movement.contains(where: { abs($0) > 0.5 }) || stableSince == nil {
                previousFrame = frame
                stableSince = Date()
            }
            return Date().timeIntervalSince(stableSince!) >= 0.3
        }, object: nil)
        guard XCTWaiter.wait(for: [settled], timeout: 15) == .completed else {
            XCTFail("Unstable tap target: \(label)")
            return
        }
        // Use the settled screen point: resolving a WebKit element coordinate can scroll again.
        let frame = element.frame
        let origin = app.frame.origin
        let point = CGVector(dx: frame.minX + frame.width * normalizedOffset.dx - origin.x,
                             dy: frame.minY + frame.height * normalizedOffset.dy - origin.y)
        print("QA tap \(label): frame=\(frame), screenOffset=\(point)")
        app.coordinate(withNormalizedOffset: .zero).withOffset(point).tap()
        #endif
    }

    private func visibleText(_ text: String) -> Bool {
        app.staticTexts.matching(NSPredicate(format: "label CONTAINS[c] %@ OR value CONTAINS[c] %@", text, text))
            .firstMatch.waitForExistence(timeout: 15)
    }

    private func assertChapter(_ position: Int, of count: Int) {
        let progress = app.descendants(matching: .any).matching(NSPredicate(
            format: "label == %@", "Rozdział \(position) z \(count)"
        )).firstMatch
        XCTAssertTrue(progress.waitForExistence(timeout: 15), app.debugDescription)
    }

    private func returnToFirstChapter(of count: Int) {
        for _ in 0..<count {
            let progress = app.descendants(matching: .any).matching(NSPredicate(
                format: "label BEGINSWITH %@ AND label ENDSWITH %@", "Rozdział ", " z \(count)"
            )).firstMatch
            guard progress.waitForExistence(timeout: 15),
                  let position = Int(progress.label.split(separator: " ").dropFirst().first ?? ""),
                  (1...count).contains(position) else {
                XCTFail("Missing chapter position: \(app.debugDescription)")
                return
            }
            if position == 1 {
                XCTAssertFalse(button("Poprzedni").isEnabled)
                return
            }
            tap("Poprzedni")
            assertChapter(position - 1, of: count)
        }
        XCTFail("Did not reach the first chapter")
    }

    private func capture(_ name: String, fullScreen: Bool = false) {
        #if targetEnvironment(macCatalyst)
        let attachment = XCTAttachment(screenshot: app.windows["SceneWindow"].screenshot())
        #else
        let attachment = XCTAttachment(screenshot: fullScreen ? XCUIScreen.main.screenshot() : app.screenshot())
        #endif
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }

    private func rotateTablet(landscape: Bool) {
        XCUIDevice.shared.orientation = landscape ? .landscapeLeft : .portrait
        var stableSince: Date?
        var previousFrame = CGRect.zero
        let resized = XCTNSPredicateExpectation(predicate: NSPredicate { [self] _, _ in
            let frame = app.webViews.firstMatch.frame
            let window = app.frame
            guard !frame.isEmpty, (frame.width > frame.height) == landscape,
                  (window.width > window.height) == landscape else {
                stableSince = nil
                return false
            }
            // WebKit's AX bounds can update before the native rotation has settled.
            if frame != previousFrame || stableSince == nil {
                previousFrame = frame
                stableSince = Date()
            }
            return Date().timeIntervalSince(stableSince!) >= 2
        }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [resized], timeout: 15), .completed)
    }

    private func scrollToHeading(_ label: String) {
        let heading = app.staticTexts[label].firstMatch
        XCTAssertTrue(heading.waitForExistence(timeout: 15), app.debugDescription)
        for _ in 0..<10 {
            let distance = heading.frame.minY - 140
            if abs(distance) < 35 { break }
            // Drag in the page margin, outside the report textarea and wind sliders.
            let start = app.webViews.firstMatch.coordinate(withNormalizedOffset: CGVector(dx: 0.98, dy: 0.75))
            let end = start.withOffset(CGVector(dx: 0, dy: -min(max(distance * 0.5, -250), 250)))
            start.press(forDuration: 0.1, thenDragTo: end, withVelocity: .slow, thenHoldForDuration: 0.3)
        }
        capture("qa-heading-\(label)")
        XCTAssertTrue(heading.isHittable, app.debugDescription)
    }

    func test01NativeScreensAndReportDistinction() {
        XCTAssertTrue(visibleText("Poznaj chmury nad sobą"))
        capture("01-dzis")
        tap("METAR / TAF", contains: true)
        XCTAssertTrue(visibleText("Rozczytaj METAR i TAF"))
        capture("02-metar-taf")
        let input = app.textViews.firstMatch
        XCTAssertTrue(input.waitForExistence(timeout: 10))
        tap("TAF: KLVM bez nagłówka")
        XCTAssertEqual(input.value as? String, "KLVM 261730Z 2618/2718 29008KT P6SM FEW090 BKN200 FM262300 VRB06KT P6SM VCSH SCT100 BKN140 PROB30 2623/2704 VRB25G40KT 6SM -TSRA BKN080CB FM270700 30008KT P6SM SCT100 BKN160")
        XCTAssertTrue(visibleText("Warunki w kolejnych godzinach"))
        XCTAssertFalse(app.staticTexts["Temperatura / punkt rosy"].exists)
        capture("qa-taf-detection")
        tapAfterShortDrag("Wiatr")
        XCTAssertTrue(visibleText("Wiatr na pokładzie"))
        capture("03-wiatr")
        tap("Atlas")
        XCTAssertTrue(app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Cirrus, pierzaste")).firstMatch.waitForExistence(timeout: 15))
        capture("04-atlas")
    }

    #if targetEnvironment(simulator)
    func test13LaboratoryGuideRestoresAfterColdStart() throws {
        // Use a fresh simulator: the test starts at the first guided question.
        let invite = app.links.matching(NSPredicate(format: "label CONTAINS %@", "Stacja METAR")).firstMatch
        XCTAssertTrue(invite.waitForExistence(timeout: 10))
        capture("beta-today")
        tap("Moje niebo")
        XCTAssertTrue(button("Rozpoznaj ze zdjęcia").waitForExistence(timeout: 15))
        XCTAssertTrue(button("Dodaj wpis").exists)
        capture("beta-notebook")
        tap("Dziś")
        XCTAssertTrue(invite.waitForExistence(timeout: 15))
        XCTAssertTrue(invite.label.contains("Odczytaj pogodę na lotnisku"))
        tapElement(invite, label: "Stacja METAR na ekranie Dziś")
        XCTAssertTrue(visibleText("Dyżur na lotnisku"))
        capture("beta-station")
        tap("Zacznij od zera")
        XCTAssertTrue(visibleText("Ile stopni jest na lotnisku?"))
        capture("beta-question")
        let code = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "14/09")).firstMatch
        tapElement(code, label: "Kod temperatury")
        tap("14°C")
        capture("beta-answer")
        let isTablet = app.frame.width > 700
        if isTablet {
            rotateTablet(landscape: true)
            XCTAssertTrue(button("Sprawdź odpowiedź").isEnabled)
            capture("beta-landscape", fullScreen: true)
        }
        tap("Sprawdź odpowiedź")
        XCTAssertTrue(visibleText("Tak, kod i odpowiedź pasują"))
        if isTablet {
            capture("beta-landscape-checked", fullScreen: true)
            rotateTablet(landscape: false)
            XCTAssertTrue(visibleText("Tak, kod i odpowiedź pasują"))
        }
        capture("beta-explanation")
        tap("Następne pytanie")
        XCTAssertTrue(visibleText("Jak daleko widać?"))
        app.terminate()
        app.launch()
        waitForBundledUI()
        tapElement(invite, label: "Wróć do Stacji METAR")
        XCTAssertTrue(visibleText("Jak daleko widać?"))
        capture("beta-resume")
        // The fixed header is inside the iPad's safe area but above the
        // 60-point cutoff used for scrolled links on phones.
        let homeLink = app.links["Dziś"].firstMatch
        XCTAssertTrue(homeLink.waitForExistence(timeout: 10), "Wróć do Dziś")
        XCTAssertTrue(app.frame.contains(homeLink.frame), "Link poza ekranem: \(homeLink.frame)")
        homeLink.tap()
        XCTAssertTrue(visibleText("Poznaj chmury nad sobą"))
        openSection("Laboratorium")
        XCTAssertTrue(visibleText("Laboratorium pogody"))
        capture("beta-catalogue")
    }

    func test14KeepsPhotosAndChapterAfterUpgrade() throws {
        // Seed the previous version with test03 and test06, then install over it without erasing data.
        try XCTSkipUnless(ProcessInfo.processInfo.environment["CHMURNIK_QA_UPGRADE"] == "1",
                          "Only run on the prepared upgrade simulator")
        XCTAssertTrue(button("Wyprawy").waitForExistence(timeout: 10))
        let entries = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Obserwacja bez rozpoznania"))
        for index in 0..<2 {
            tap("Moje niebo")
            XCTAssertTrue(entries.element(boundBy: 1).waitForExistence(timeout: 15))
            XCTAssertEqual(entries.count, 2)
            tapElement(entries.element(boundBy: index), label: "Zapisana obserwacja")
            XCTAssertTrue(app.images.matching(NSPredicate(format: "label BEGINSWITH %@", "Własne zdjęcie nieba"))
                .firstMatch.waitForExistence(timeout: 15))
            XCTAssertTrue(button("Ukryj zaznaczenie").exists)
            capture("upgrade-photo-\(index)")
            tap("Szczegóły zapisanego wyniku")
            XCTAssertTrue(visibleText("3.0-ensemble-selected-region-experimental"))
            tap("Dziś")
        }
        tap("Pełne lekcje")
        openLesson("Czytanie atmosfery w pionie")
        assertChapter(2, of: 6)
        capture("upgrade-chapter")
    }

    func test15LaboratoryRainbowControls() throws {
        openSection("Laboratorium")
        let rainbow = app.links.matching(NSPredicate(format: "label CONTAINS %@", "Jak wysoko sięga tęcza?")).firstMatch
        tapElement(rainbow, label: "Tęcza")
        tap("Swobodnie")
        tap("Od początku")
        XCTAssertTrue(visibleText("Pierwszy łuk: 30° nad horyzontem"))
        tap("Zwiększ: Słońce za plecami")
        XCTAssertTrue(visibleText("Pierwszy łuk: 29° nad horyzontem"))
        capture("beta-rainbow-sun", fullScreen: true)
        tap("Bez kropli")
        XCTAssertTrue(visibleText("Nie ma łuku"))
        tap("Kurtyna deszczu")
        XCTAssertTrue(visibleText("Pierwszy łuk: 29° nad horyzontem"))
    }
    #endif

    func test02HelpAndPrivacyAreReachable() {
        tap("Pomoc i prywatność")
        XCTAssertTrue(visibleText("Aparat i biblioteka"))
        tap("Prywatność")
        XCTAssertTrue(visibleText("Twoje niebo jest Twoje."))
        XCTAssertTrue(visibleText("Co zostaje na urządzeniu"))
        capture("qa-prywatnosc")
    }

    #if targetEnvironment(simulator)
    private func selectCloudFixture(_ attempt: Int) throws {
        // The dates on the original JPGs bracket the six stock photos. A repeat import
        // duplicates both fixtures on some runtimes without changing those endpoints.
        let photos = app.scrollViews.images.matching(identifier: "PXGGridLayout-Info")
        let populated = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            [8, 10].contains(photos.count)
        }, object: nil)
        let ready = XCTWaiter.wait(for: [populated], timeout: 20)
        capture("qa-gallery-\(attempt)")
        XCTAssertEqual(ready, .completed, "Use an isolated gallery with the reviewed fixtures: " + app.debugDescription)
        // The private picker, unlike the old multi-picker, shows the newest photo first.
        // Use the higher copy in duplicate galleries to avoid the floating sort controls.
        let oldest = photos.count == 10 ? 8 : 7
        let photo = photos.element(boundBy: attempt == 1 ? oldest : 0)
        XCTAssertTrue(photo.waitForExistence(timeout: 10), app.debugDescription)
        photo.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.4)).tap()
        XCTAssertTrue(app.buttons["Cancel"].firstMatch.waitForNonExistence(timeout: 12), "Picker did not accept the selected fixture")
    }
    #endif

    func test03PhotoLibraryAndPersistentObservation() throws {
        #if !targetEnvironment(simulator)
        throw XCTSkip("Requires an isolated simulator with a fixture-only photo library")
        #else
        // Run on an isolated simulator, with camera denied and licensed atlas photos added.
        // This exercises the real picker/model/vault, not physical camera hardware.
        print("QA UIKit Reduce Motion: \(UIAccessibility.isReduceMotionEnabled)")
        for attempt in 1...2 {
            tap("Dziś")
            tap("Zrób zdjęcie")
            XCTAssertFalse(app.alerts["CHMURNIK"].waitForExistence(timeout: 2), "Only one in-app explanation should appear")
            // Some simulator runtimes report the missing camera before the denied permission.
            let cameraNotice = app.descendants(matching: .any).matching(NSPredicate(
                format: "label CONTAINS %@ OR label CONTAINS %@",
                "CHMURNIK nie ma dostępu do aparatu.",
                "Aparat jest niedostępny."
            )).firstMatch
            XCTAssertTrue(cameraNotice.waitForExistence(timeout: 15))
            let gallery = button("Wybierz z biblioteki")
            XCTAssertEqual(XCTWaiter.wait(for: [XCTNSPredicateExpectation(predicate: NSPredicate(format: "enabled == true"), object: gallery)], timeout: 20), .completed)
            tap("Wybierz z biblioteki")
            if attempt == 1 {
                let cancel = app.buttons["Cancel"].firstMatch
                XCTAssertTrue(cancel.waitForExistence(timeout: 20), app.debugDescription)
                cancel.tap()
                XCTAssertTrue(gallery.waitForExistence(timeout: 10))
                XCTAssertFalse(cameraNotice.exists)
                tap("Wybierz z biblioteki")
            }
            try selectCloudFixture(attempt)
            let proposal = button("Zaznacz proponowany fragment 1")
            XCTAssertTrue(proposal.waitForExistence(timeout: 90), app.debugDescription)
            let image = app.images["Całe własne zdjęcie nieba, bez przycinania"]
            XCTAssertTrue(image.exists)
            capture("qa-local-proposals-\(attempt)")
            let imageFrame = image.frame
            XCTAssertGreaterThan(imageFrame.height, 0)
            let fixtureAspect: CGFloat = attempt == 1 ? 1225.0 / 919.0 : 1280.0 / 768.0
            XCTAssertEqual(imageFrame.width / imageFrame.height, fixtureAspect, accuracy: 0.025,
                           "Picker selected a different image or the preview was cropped")
            XCTAssertFalse(button("Sprawdź zaznaczony fragment").exists)
            tap("Zaznacz proponowany fragment 1")
            XCTAssertEqual(button("Fragment 1").value as? String, "1")
            if attempt == 2 {
                let surface = button("Wskaż miejsce na zdjęciu; strzałki przesuwają wybór")
                let markers = app.descendants(matching: .any).matching(NSPredicate(
                    format: "(elementType == %d OR elementType == %d) AND label BEGINSWITH %@",
                    XCUIElement.ElementType.button.rawValue, XCUIElement.ElementType.switch.rawValue,
                    "Zaznacz proponowany fragment"
                )).allElementsBoundByIndex.map { $0.frame.insetBy(dx: -8, dy: -8) }
                // The center can be covered by a proposal marker: touch the photo itself.
                let candidates = [0.25, 0.5, 0.75].flatMap { x in
                    [0.25, 0.5, 0.75].map { y in CGVector(dx: x, dy: y) }
                }
                guard let point = candidates.first(where: { offset in
                    let p = CGPoint(x: surface.frame.minX + surface.frame.width * offset.dx,
                                    y: surface.frame.minY + surface.frame.height * offset.dy)
                    return app.frame.insetBy(dx: 8, dy: 8).contains(p) && !markers.contains { $0.contains(p) }
                }) else {
                    XCTFail("No unobscured point on the photo for manual selection")
                    return
                }
                tapElement(surface, label: "Manual photo selection outside proposal markers", normalizedOffset: point)
                XCTAssertTrue(button("Więcej kontekstu").waitForExistence(timeout: 15), app.debugDescription)
                XCTAssertEqual(button("Fragment 1").value as? String, "0")
                let grip = button("Przesuń ramkę: przeciągnij lub użyj strzałek")
                let initial = grip.frame
                let visible = initial.intersection(surface.frame).intersection(app.frame.insetBy(dx: 40, dy: 90))
                XCTAssertFalse(visible.isEmpty, "Crop must be draggable on the image")
                let from = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(
                    dx: visible.midX - app.frame.minX, dy: visible.midY - app.frame.minY))
                let dx: CGFloat = initial.midX <= surface.frame.midX ? 32 : -32
                from.press(forDuration: 0.2, thenDragTo: from.withOffset(CGVector(dx: dx, dy: 0)))
                XCTAssertGreaterThan((grip.frame.midX - initial.midX) * (dx > 0 ? 1 : -1), 6)
                XCTAssertEqual(grip.frame.width, initial.width, accuracy: 1.5)
                let corner = app.sliders["Zmień rozmiar ramki: przeciągnij róg lub użyj strzałek"]
                tapElement(corner, label: "Focus the resize corner")
                let beforeResize = grip.frame.width
                let handle = corner.frame
                let cornerPoint = app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(
                    dx: handle.minX + 0.8 * handle.width - app.frame.minX,
                    dy: handle.minY + 0.8 * handle.height - app.frame.minY))
                cornerPoint.press(forDuration: 0.15, thenDragTo: cornerPoint.withOffset(CGVector(dx: -40, dy: -40)),
                                  withVelocity: .slow, thenHoldForDuration: 0.15)
                XCTAssertLessThan(grip.frame.width, beforeResize - 6)
                tap("Więcej kontekstu")
                XCTAssertEqual(button("Więcej kontekstu").value as? String, "1")
                XCTAssertTrue(button("Cofnij zmianę kadru").exists)
                let beforePinch = grip.frame
                let relativeY = beforePinch.midY - surface.frame.minY
                grip.pinch(withScale: 0.65, velocity: -1)
                XCTAssertLessThan(grip.frame.width, beforePinch.width - 6)
                capture("qa-photo-pinch")
                tap("Cofnij zmianę kadru")
                XCTAssertEqual(grip.frame.width, beforePinch.width, accuracy: 1.5)
                XCTAssertEqual(grip.frame.midX, beforePinch.midX, accuracy: 1.5)
                XCTAssertEqual(grip.frame.midY - surface.frame.minY, relativeY, accuracy: 1.5)
                capture("qa-manual-photo-context")
            }
            tap("Sprawdź zaznaczony fragment")
            let details = button("Szczegóły analizy i jej ograniczenia")
            XCTAssertTrue(details.waitForExistence(timeout: 90), app.debugDescription)
            XCTAssertTrue(visibleText("Wynik analizy") || visibleText("Wskazówka modelu"))
            if attempt == 1 {
                tap("Bliżej")
                XCTAssertFalse(details.exists, "Changing the crop must clear the old model result before saving")
                tap("Sprawdź zaznaczony fragment")
                XCTAssertTrue(details.waitForExistence(timeout: 90), app.debugDescription)
            }
            tap("Szczegóły analizy i jej ograniczenia")
            XCTAssertTrue(visibleText("3.0-ensemble-selected-region-experimental"), app.debugDescription)
            tap("Szczegóły analizy i jej ograniczenia")
            if attempt == 1 {
                tap("Sprawdź szerszy kadr")
                XCTAssertTrue(visibleText("Szerszy kadr:"))
                tap("Zamknij rozpoznawanie")
                tap("Wróć do zdjęcia")
                XCTAssertTrue(visibleText("Szerszy kadr:"))
            }
            capture("qa-local-model-\(attempt)")
            tap("Zapisz w Moim niebie")
            XCTAssertTrue(visibleText("Twoje rozpoznanie i notatki"), app.debugDescription)
            tap("Szczegóły zapisanego wyniku")
            XCTAssertTrue(visibleText("3.0-ensemble-selected-region-experimental"), app.debugDescription)
            app.terminate()
            app.launch()
            waitForBundledUI()
            tap("Moje niebo")
            let observation = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Obserwacja bez rozpoznania")).firstMatch
            XCTAssertTrue(observation.waitForExistence(timeout: 15), app.debugDescription)
            observation.tap()
            XCTAssertTrue(visibleText("Twoje rozpoznanie i notatki"))
            tap("Szczegóły zapisanego wyniku")
            XCTAssertTrue(visibleText("3.0-ensemble-selected-region-experimental"))
            tap("Ukryj zaznaczenie")
            tap("Pokaż zaznaczenie")
            capture("05-moje-niebo-\(attempt)")
        }
        tap("Moje niebo")
        let observations = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Obserwacja bez rozpoznania"))
        XCTAssertEqual(XCTWaiter.wait(for: [XCTNSPredicateExpectation(
            predicate: NSPredicate { _, _ in observations.count >= 2 }, object: nil
        )], timeout: 15), .completed, app.debugDescription)
        let date = app.descendants(matching: .any).matching(NSPredicate(
            format: "label == %@ AND elementType != %d", "Data obserwacji",
            XCUIElement.ElementType.staticText.rawValue
        )).firstMatch
        XCTAssertTrue(date.waitForExistence(timeout: 10), app.debugDescription)
        XCTAssertGreaterThan(date.frame.width, 0)
        XCTAssertLessThanOrEqual(date.frame.maxX, app.frame.maxX - 10, app.debugDescription)
        capture("06-kolekcja")
        #endif
    }

    func test12PhotoKeyboard() throws {
        #if !targetEnvironment(simulator)
        throw XCTSkip("Requires an isolated simulator with a fixture-only photo library")
        #else
        tap("Atlas")
        let input = app.searchFields.firstMatch.exists ? app.searchFields.firstMatch : app.textFields.firstMatch
        if app.buttons["Wyczyść wyszukiwanie"].firstMatch.exists { tap("Wyczyść wyszukiwanie") }
        tapElement(input, label: "Check external keyboard input independently of the crop")
        input.typeKey("c", modifierFlags: [])
        input.typeKey("i", modifierFlags: [])
        let typed = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in
            (input.value as? String)?.lowercased() == "ci"
        }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [typed], timeout: 5), .completed,
                       "Device Hub must deliver hardware keys to a standard field; observed \(String(describing: input.value))")
        tap("Wyczyść wyszukiwanie")
        tap("Dziś")
        tap("Zdjęcie z biblioteki")
        try selectCloudFixture(1)
        XCTAssertTrue(button("Zaznacz proponowany fragment 1").waitForExistence(timeout: 90))
        let surface = button("Wskaż miejsce na zdjęciu; strzałki przesuwają wybór")
        // Clear sky between the reviewed first fixture's markers; leave room on both sides.
        tapElement(surface, label: "Set a manual crop", normalizedOffset: CGVector(dx: 0.44, dy: 0.33))
        let grip = button("Przesuń ramkę: przeciągnij lub użyj strzałek")
        let corner = app.sliders["Zmień rozmiar ramki: przeciągnij róg lub użyj strzałek"]
        tapElement(corner, label: "Focus the visible diagonal resize glyph",
                   normalizedOffset: CGVector(dx: 0.8, dy: 0.8))
        let initial = grip.frame
        app.typeKey("=", modifierFlags: [])
        let grew = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in grip.frame.width > initial.width + 1 }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [grew], timeout: 5), .completed, "The external key must enlarge the selected crop")
        let step = min(surface.frame.width, surface.frame.height) * 0.04
        XCTAssertEqual(grip.frame.width - initial.width, step, accuracy: 1.5, "One key must produce exactly one resize")
        XCTAssertEqual(grip.frame.minX, initial.minX, accuracy: 1.5)
        XCTAssertEqual(grip.frame.minY, initial.minY, accuracy: 1.5)
        capture("qa-keyboard-enlarged")
        app.typeKey(.leftArrow, modifierFlags: [])
        let returned = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in abs(grip.frame.width - initial.width) < 1.5 }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [returned], timeout: 5), .completed, "Left arrow must reverse the adjustment")
        capture("qa-keyboard-crop")
        tapElement(grip, label: "Focus the inside of the frame for keyboard movement")
        let beforeMove = grip.frame
        app.typeKey(.rightArrow, modifierFlags: [])
        let moved = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in grip.frame.minX > beforeMove.minX + 1 }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [moved], timeout: 5), .completed)
        XCTAssertEqual(grip.frame.minX - beforeMove.minX, surface.frame.width * 0.05, accuracy: 1.5)
        XCTAssertEqual(grip.frame.width, beforeMove.width, accuracy: 1.5)
        tap("Zamknij rozpoznawanie")
        tap("Porzuć bez zapisu")
        tap("Atlas")
        tapElement(input, label: "Restore normal typing outside the editor")
        input.typeKey("=", modifierFlags: [])
        let restored = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in (input.value as? String) == "=" }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [restored], timeout: 5), .completed, "The crop must not intercept keys after closing")
        #endif
    }

    private func openCirrusPhotos() -> String {
        tap("Atlas")
        tap("Cirrus, pierzaste", contains: true)
        let illustrated = app.links["Narysuj chmurę"].firstMatch.exists
        if illustrated {
            XCTAssertTrue(visibleText("Cirrus uncinus"))
            capture("qa-cirrus-plate", fullScreen: true)
            // Depending on WebKit, a button with aria-haspopup can be exposed as a pop-up button.
            let gallery = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Zdjęcia i opis")).firstMatch
            tapElement(gallery, label: "Zdjęcia i opis")
        }
        let author = illustrated ? "Famartin" : "PiccoloNamek"
        XCTAssertTrue(visibleText(author))
        return author
    }

    #if targetEnvironment(simulator)
    private func verifyAtlasTrip(_ module: String, _ chapters: Int, _ link: String, _ exercise: () -> Void) throws {
        try XCTSkipUnless(app.frame.width < 641, "Requires the compact lesson reader")
        tap("Dziś")
        tap("Pełne lekcje")
        openLesson(module)
        XCTAssertTrue(button("Poprzedni").waitForExistence(timeout: 15))
        returnToFirstChapter(of: chapters)
        assertChapter(1, of: chapters)
        tap("Następny")
        assertChapter(2, of: chapters)
        tapElement(app.links[link].firstMatch, label: link, maximumScrolls: 18)
        exercise()
        let back = "Wróć do lekcji"
        tapElement(app.links[back].firstMatch, label: back, maximumScrolls: 18)
        assertChapter(2, of: chapters)
        capture("qa-chapter-\(chapters)-\(link)")
        tap("Następny")
        assertChapter(3, of: chapters)
    }

    func test20SketchRestoresReading() throws {
        try verifyAtlasTrip("Dziesięć rodzajów bez wkuwania", 5, "Narysuj chmurę") {
            tap("Kłąb")
            tap("Kowadło")
            XCTAssertTrue(button("Podpisz chmurę").exists)
            capture("qa-anvil")
        }
    }

    func test21NightRestoresReading() throws {
        try verifyAtlasTrip("Gatunki, odmiany i sporne granice", 7, "Po zmroku") {
            tap("Zorza polarna")
            tap("Zdjęcie")
            XCTAssertTrue(visibleText("Jonatan Pie"))
            capture("qa-night")
        }
    }

    func test22PilotRestoresReading() throws {
        try verifyAtlasTrip("Chmury w METAR i TAF", 7, "Pogoda dla pilotów") {
            let pilotCourse = app.links.matching(NSPredicate(format: "label CONTAINS %@", "PPL")).firstMatch
            tapElement(pilotCourse, label: "PPL")
            tap("Rozwiąż cztery przypadki")
            XCTAssertTrue(visibleText("dane fikcyjne"))
            capture("qa-ppl")
            tap("Dla pilotów")
        }
    }
    #endif

    func test16DrawACloudAndCheckItsName() throws {
        tap("Atlas")
        let sketch = app.links["Narysuj chmurę"].firstMatch
        try XCTSkipUnless(sketch.waitForExistence(timeout: 10), "Requires the illustrated atlas")
        tap("Punkt 1: Kopuła")
        XCTAssertTrue(visibleText("wypukłości"))
        capture("preview-cumulus")
        tapElement(sketch, label: "Narysuj chmurę")
        tap("Kłąb")
        tap("Kowadło")
        XCTAssertFalse(button("Soczewka").exists)
        capture("preview-anvil")
        tap("Podpisz chmurę")
        let signature = app.textFields.firstMatch
        tapElement(signature, label: "Podpis rysunku")
        signature.typeText("cb")
        tap("Sprawdź podpis")
        XCTAssertTrue(visibleText("Trafny podpis"))
        XCTAssertTrue(visibleText("Cumulonimbus"))
        capture("preview-signature")
        tap("Narysuj kolejną")
        XCTAssertTrue(visibleText("Podpisane w tej sesji"))
        tap("Atlas chmur")
        XCTAssertTrue(sketch.waitForExistence(timeout: 10))
    }

    func test17NightSkyAndPilotPractice() throws {
        tap("Atlas")
        try XCTSkipUnless(app.links["Narysuj chmurę"].firstMatch.waitForExistence(timeout: 10), "Requires the illustrated atlas")
        let night = app.links.matching(NSPredicate(format: "label CONTAINS %@", "Po zmroku")).firstMatch
        tapElement(night, label: "Po zmroku")
        tap("Punkt 1: Jasne fale")
        capture("preview-nlc")
        tap("Zorza polarna")
        tap("Zdjęcie")
        XCTAssertTrue(visibleText("Jonatan Pie"))
        capture("preview-aurora")
        tap("Pogoda kosmiczna i lot")
        XCTAssertTrue(visibleText("Pogoda na trasie"))
        tap("Rozwiąż cztery przypadki")
        XCTAssertTrue(visibleText("dane fikcyjne"))
        capture("preview-aviation")
        tap("Dla pilotów")
        tap("Atlas chmur")
        XCTAssertTrue(app.links["Narysuj chmurę"].firstMatch.waitForExistence(timeout: 10))
    }

    // A full WebKit flick can move a nearby control under
    // the status bar on a compact display. Drag in the page margin.
    #if !targetEnvironment(macCatalyst)
    private func centerByDragging(_ item: XCUIElement) {
        let bounds = app.frame
        for _ in 0..<4 {
            let delta = item.frame.midY - bounds.midY
            if abs(delta) < bounds.height * 0.32 { break }
            let distance = min(abs(delta), bounds.height * 0.45) * (delta > 0 ? 1 : -1)
            let start = app.coordinate(withNormalizedOffset: .zero).withOffset(
                CGVector(dx: 24, dy: bounds.height * 0.5 + distance * 0.5))
            start.press(forDuration: 0.08, thenDragTo: start.withOffset(CGVector(dx: 0, dy: -distance)),
                        withVelocity: .slow, thenHoldForDuration: 0.15)
        }
    }
    #endif

    private func tapAfterShortDrag(_ label: String) {
        let item = button(label)
        #if !targetEnvironment(macCatalyst)
        XCTAssertTrue(item.waitForExistence(timeout: 10), label)
        centerByDragging(item)
        #endif
        tapElement(item, label: label)
    }

    func test18ManualCropWhenNoRegionIsProposed() throws {
        #if !targetEnvironment(simulator)
        throw XCTSkip("Requires an isolated simulator with a fixture-only photo library")
        #else
        // Add only cirrus-uncinus-new-jersey.jpg to the six stock photos. Both current
        // masks abstain on this image; revalidate the fixture when replacing them.
        try XCTSkipUnless(ProcessInfo.processInfo.environment["CHMURNIK_QA_NO_REGION"] == "1",
                          "Requires the isolated no-proposal fixture")
        tapAfterShortDrag("Zdjęcie z biblioteki")
        let photos = app.scrollViews.images.matching(identifier: "PXGGridLayout-Info")
        let ready = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in photos.count == 7 }, object: nil)
        guard XCTWaiter.wait(for: [ready], timeout: 20) == .completed else {
            capture("qa-no-region-gallery")
            return XCTFail("Expected six stock photos and one public Cirrus photograph")
        }
        photos.element(boundBy: 0).coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.4)).tap()
        let manual = app.descendants(matching: .any).matching(NSPredicate(
            format: "label CONTAINS %@", "Nadal możesz zaznaczyć go ręcznie.")).firstMatch
        guard manual.waitForExistence(timeout: 90) else {
            capture("qa-no-region-unexpected")
            return XCTFail("Expected a completed search with no region, not a detector error")
        }
        let surface = button("Wskaż miejsce na zdjęciu; strzałki przesuwają wybór")
        XCTAssertFalse(button("Zaznacz proponowany fragment 1").exists)
        XCTAssertFalse(button("Sprawdź zaznaczony fragment").exists)
        capture("qa-no-region")
        tapElement(surface, label: "Select a cloud manually", normalizedOffset: CGVector(dx: 0.43, dy: 0.38))
        XCTAssertTrue(button("Przesuń ramkę: przeciągnij lub użyj strzałek").waitForExistence(timeout: 10))
        capture("qa-no-region-manual")
        tap("Sprawdź zaznaczony fragment")
        XCTAssertTrue(button("Szczegóły analizy i jej ograniczenia").waitForExistence(timeout: 90))
        capture("qa-no-region-result")
        tap("Zamknij rozpoznawanie")
        tap("Porzuć bez zapisu")
        XCTAssertTrue(button("Zdjęcie z biblioteki").waitForExistence(timeout: 10))
        #endif
    }

    func test19CompareTwoTowerTopsOnActualPhotos() throws {
        tap("Atlas")
        try XCTSkipUnless(app.links["Narysuj chmurę"].firstMatch.waitForExistence(timeout: 10), "Requires the illustrated atlas")
        tap("Ostra wieża")
        tapAfterShortDrag("Porównaj z Cumulonimbus")
        XCTAssertTrue(button("Tylko prawa").waitForExistence(timeout: 10))
        capture("preview-towers")
        tapAfterShortDrag("Zdjęcia")
        let left = "Powiększ zdjęcie: Cumulus congestus"
        let right = "Powiększ zdjęcie: Cumulonimbus calvus"
        XCTAssertTrue(button(left).waitForExistence(timeout: 10))
        XCTAssertTrue(button(right).exists)
        capture("preview-towers-photos")
        tapAfterShortDrag(left)
        XCTAssertTrue(visibleText("Prześledź prawą krawędź"))
        tapAfterShortDrag("Tylko prawe")
        XCTAssertTrue(visibleText("zaczynają się zacierać"))
        capture("preview-towers-zoom")
        tapAfterShortDrag("Pokaż oba zdjęcia")
        tapAfterShortDrag("Ilustracje")
        XCTAssertTrue(button("Tylko prawa").waitForExistence(timeout: 10))
        XCTAssertFalse(button(left).exists)
    }

    func test04UsefulToolScreens() {
        tap("METAR / TAF", contains: true)
        tap("TAF: KLVM bez nagłówka")
        scrollToHeading("Warunki w kolejnych godzinach")
        capture("store-taf-timeline")
        // A full flick from the timeline can land the switch under the status bar.
        tapAfterShortDrag("Wiatr")
        scrollToHeading("Wiatr na pokładzie")
        capture("store-wind-tool")
        _ = openCirrusPhotos()
        capture("store-atlas-cirrus")
    }

    func test05TabletWorkspaceRotatesWithoutLosingTheRoute() throws {
        #if targetEnvironment(macCatalyst)
        throw XCTSkip("Tablet orientation test")
        #else
        guard app.frame.width > 700 else { throw XCTSkip("iPad only") }
        defer { XCUIDevice.shared.orientation = .portrait }
        capture("ipad-portrait-home", fullScreen: true)
        rotateTablet(landscape: true)
        let author = openCirrusPhotos()
        capture("ipad-landscape-atlas", fullScreen: true)
        rotateTablet(landscape: false)
        XCTAssertTrue(visibleText(author))
        capture("ipad-portrait-atlas", fullScreen: true)
        rotateTablet(landscape: true)
        tap("Zamknij kartę")
        tap("METAR i TAF")
        tap("TAF: KLVM bez nagłówka")
        XCTAssertTrue(visibleText("Warunki w kolejnych godzinach"))
        capture("ipad-landscape-taf", fullScreen: true)
        #endif
    }

    func test06FullLessonsAndSavedChapter() throws {
        #if targetEnvironment(macCatalyst)
        throw XCTSkip("Uses compact phone chapter navigation")
        #else
        guard app.frame.width < 641 else { throw XCTSkip("Compact phone only") }
        tap("Pełne lekcje")
        openLesson("Chmury w METAR i TAF")
        XCTAssertTrue(button("Poprzedni").waitForExistence(timeout: 15), app.debugDescription)
        returnToFirstChapter(of: 7)
        assertChapter(1, of: 7)
        // Cross a short chapter in both directions. A stale WKWebView
        // scroll offset can leave the next button visible but untappable.
        for position in [2, 3] {
            tap("Następny")
            assertChapter(position, of: 7)
        }
        returnToFirstChapter(of: 7)
        assertChapter(1, of: 7)
        for position in 2...7 {
            tap("Następny")
            assertChapter(position, of: 7)
        }
        XCTAssertTrue(visibleText("Czego kod nie mówi"))
        capture("qa-lesson-last-chapter")
        tap("Ścieżka nauki")
        openLesson("Czytanie atmosfery w pionie")
        XCTAssertTrue(button("Poprzedni").waitForExistence(timeout: 15), app.debugDescription)
        returnToFirstChapter(of: 6)
        assertChapter(1, of: 6)
        XCTAssertTrue(visibleText("Trzy różne pytania o wysokość"))
        tap("Następny")
        assertChapter(2, of: 6)
        capture("qa-lesson-shorter-route")
        app.terminate()
        app.launch()
        waitForBundledUI()
        tap("Dziś")
        tap("Pełne lekcje")
        openLesson("Czytanie atmosfery w pionie")
        assertChapter(2, of: 6)
        capture("qa-lesson-restored-chapter")
        #endif
    }

    func test08CompactNavigationAndDailyReveal() throws {
        #if targetEnvironment(macCatalyst)
        throw XCTSkip("Compact iOS navigation; Mac sidebar is tested separately")
        #else
        verifyNavigationAndDailyReveal()
        #endif
    }

    func test09MacNavigationAndDailyReveal() throws {
        #if targetEnvironment(macCatalyst)
        verifyNavigationAndDailyReveal(layersLabel: "Mapy i warstwy")
        #else
        throw XCTSkip("Isolated Mac QA only")
        #endif
    }

    func test10BundledWorkshopAndLessonRoundTrip() {
        let compactLesson = app.frame.width < 641
        tap("Dziś")
        tap("Pełne lekcje")
        openLesson("Dlaczego chmura powstaje")
        if compactLesson {
            XCTAssertTrue(button("Poprzedni").waitForExistence(timeout: 15), app.debugDescription)
            returnToFirstChapter(of: 5)
            assertChapter(1, of: 5)
            tap("Następny")
            assertChapter(2, of: 5)
        } else {
            XCTAssertTrue(visibleText("Unoszenie i chłodzenie adiabatyczne"))
            XCTAssertFalse(button("Następny").exists)
        }
        let workshop = app.links.matching(NSPredicate(format: "label CONTAINS %@", "Kiedy pojawi się chmura?")).firstMatch
        tapElement(workshop, label: "Pracownia kondensacji w paczce aplikacji")
        XCTAssertTrue(app.wait(for: .runningForeground, timeout: 15))
        XCTAssertTrue(button("Swobodnie").waitForExistence(timeout: 30), app.debugDescription)
        tap("Swobodnie")
        XCTAssertTrue(visibleText("Początkowo 24,0°C"))
        let edge = app.coordinate(withNormalizedOffset: CGVector(dx: 0.075, dy: 0.74))
        edge.press(forDuration: 0.09, thenDragTo: edge.withOffset(CGVector(dx: 0, dy: -300)),
                   withVelocity: .slow, thenHoldForDuration: 0.22)
        tap("Zwiększ: Uniesienie powietrza")
        XCTAssertTrue(visibleText("100 m"))
        capture("native-bundled-workshop-cloud-action")
        tap("Sprawdź się")
        XCTAssertTrue(button("Przypomnij zasadę").waitForExistence(timeout: 15))
        XCTAssertFalse(button("Zwiększ: Uniesienie powietrza").exists)
        capture("native-bundled-workshop-independent-case")
        tapElement(app.links["Lekcja"].firstMatch, label: "Powrót z pracowni do lekcji")
        if compactLesson { assertChapter(2, of: 5) }
        XCTAssertTrue(visibleText("Unoszenie i chłodzenie adiabatyczne"))
        capture("native-workshop-restores-lesson-chapter")
        app.terminate()
        app.launch()
        waitForBundledUI()
        tap("Dziś")
        tap("Pełne lekcje")
        openLesson("Dlaczego chmura powstaje")
        if compactLesson { assertChapter(2, of: 5) }
        else { XCTAssertTrue(visibleText("Unoszenie i chłodzenie adiabatyczne")) }
    }

    func test11EveryBundledWorkshopOpensAndReturnsToCatalog() {
        tap("Dziś")
        tap("Pełne lekcje")
        openLesson("Dlaczego chmura powstaje")
        tapElement(app.links.matching(NSPredicate(format: "label CONTAINS %@", "Kiedy pojawi się chmura?")).firstMatch,
                   label: "Wejście do lokalnej pracowni")
        tapElement(app.links["Pracownia"].firstMatch, label: "Katalog pracowni")
        // Use the catalogue's actionable links, not a second copy of its editorial titles.
        let cards = app.links.matching(NSPredicate(format: "label ENDSWITH %@", " Otwórz"))
        XCTAssertTrue(cards.firstMatch.waitForExistence(timeout: 15))
        let workshops = cards.allElementsBoundByIndex.map(\.label)
        XCTAssertEqual(workshops.count, 14)
        XCTAssertEqual(Set(workshops).count, workshops.count)
        for (index, title) in workshops.enumerated() {
            let card = app.links[title].firstMatch
            // The phone catalogue contains fourteen illustrated cards, beyond eight swipes.
            tapElement(card, label: title, maximumScrolls: 24)
            XCTAssertTrue(app.wait(for: .runningForeground, timeout: 15))
            XCTAssertTrue(app.descendants(matching: .any).matching(NSPredicate(
                format: "(elementType == %d OR elementType == %d) AND label CONTAINS %@",
                XCUIElement.ElementType.button.rawValue, XCUIElement.ElementType.switch.rawValue,
                "Sprawdź się")).firstMatch.waitForExistence(timeout: 30), title)
            capture("native-workshop-\(index + 1)")
            tapElement(app.links["Pracownia"].firstMatch, label: "Powrót z \(title)")
            XCTAssertTrue(visibleText("Pracownia pogody"))
            XCTAssertTrue(card.waitForExistence(timeout: 15), title)
            XCTAssertEqual(cards.count, workshops.count)
        }
    }

    // WKWebView exposes aria-haspopup="dialog" triggers as Other on iOS 27.
    private func openWorkshopSheet(_ label: String) {
        let trigger = app.webViews.firstMatch.descendants(matching: .any)
            .matching(NSPredicate(format: "label == %@", label)).firstMatch
        tapElement(trigger, label: label)
    }

    #if targetEnvironment(simulator)
    private func openAtlasIndex() {
        tap("Atlas")
        XCTAssertTrue(button("Punkt 1: Kopuła").waitForExistence(timeout: 12))
        openWorkshopSheet("Indeks · 49")
        XCTAssertTrue(button("Zbuduj nazwę").waitForExistence(timeout: 12))
    }

    func test25TermHasIllustrationAndFieldExample() {
        openAtlasIndex()
        let input = app.searchFields.firstMatch.exists ? app.searchFields.firstMatch : app.textFields.firstMatch
        tapElement(input, label: "Szukaj w indeksie WMO")
        input.typeText("wolne niebo\n")
        XCTAssertTrue(app.keyboards.firstMatch.waitForNonExistence(timeout: 6), "Klawiatura zasłania wynik wyszukiwania")
        XCTAssertEqual((input.value as? String)?.lowercased(), "wolne niebo")
        let trigger = app.webViews.firstMatch.descendants(matching: .any).matching(NSPredicate(
            format: "label CONTAINS[c] 'volutus' AND label CONTAINS[c] 'walcowaty' AND label CONTAINS[c] 'Pokaż: Wolne niebo'"
        )).firstMatch
        XCTAssertTrue(trigger.waitForExistence(timeout: 10))
        capture("atlas-szukaj", fullScreen: true)
        tapElement(trigger, label: "volutus")
        let point = "Ilustracja, punkt 2: Wolne niebo"
        XCTAssertTrue(button(point).waitForExistence(timeout: 12))
        XCTAssertFalse(button("Zdjęcie, punkt 2: Wolne niebo").exists)
        XCTAssertTrue(visibleText("Nad wałem zostaje pas błękitu"), "Wyszukanie szczegółu powinno od razu go podświetlić")
        capture("atlas-volutus", fullScreen: true)
        tap("Oba")
        XCTAssertTrue(button("Zdjęcie, punkt 2: Wolne niebo").waitForExistence(timeout: 10))
        XCTAssertTrue(visibleText("Tuż nad jasną krawędzią jest przerwa"))
        capture("atlas-duet", fullScreen: true)
        tap("Zdjęcie")
        XCTAssertFalse(button(point).exists)
        // A fast swipe can hide this button behind the sticky term header on short displays.
        tapAfterShortDrag("Spróbuj bez podpowiedzi")
        let target = "Wskaż na zdjęciu"
        XCTAssertTrue(visibleText("Gdzie nad wałem widać przerwę"))
        XCTAssertFalse(button("Zobacz: arcus").exists)
        capture("atlas-proba", fullScreen: true)
        XCTAssertTrue(button(target).waitForExistence(timeout: 10))
        XCTAssertFalse(button("Zdjęcie, punkt 2: Wolne niebo").exists)
        tapElement(button(target), label: target, normalizedOffset: CGVector(dx: 0.79, dy: 0.43))
        tap("Porównaj z atlasem")
        XCTAssertTrue(visibleText("Twój punkt"))
        XCTAssertTrue(button("Zdjęcie, punkt 2: Wolne niebo").exists)
        capture("atlas-wynik", fullScreen: true)
        tap("Zamknij hasło")
        XCTAssertTrue(button("Zamknij hasło").waitForNonExistence(timeout: 5))
        XCTAssertTrue(trigger.exists)
    }

    func test26GenusFromIndexKeepsItsSpecies() {
        openAtlasIndex()
        tap("Ci: otwórz Cirrus")
        let fiber = "Punkt 1: Osobne nitki"
        let hook = "Punkt 1: Zagięty koniec"
        XCTAssertTrue(button(fiber).waitForExistence(timeout: 10))
        XCTAssertFalse(button("Włącz lupę").exists)
        tap(fiber)
        tap("Zdjęcie")
        XCTAssertTrue(visibleText("Jasne włókna wspinają się ukośnie"))
        capture("atlas-wlokna", fullScreen: true)
        tap("Haczyki")
        XCTAssertTrue(button(hook).waitForExistence(timeout: 10))
        tap(hook)
        tap("Oba")
        XCTAssertTrue(visibleText("haczyk jest mniej regularny"))
        capture("atlas-haczyk", fullScreen: true)
        tap("Galeria i lupa", contains: true)
        XCTAssertTrue(button("Włącz lupę").waitForExistence(timeout: 10))
        XCTAssertTrue(visibleText("Gdzie zaczyna się jedna z wygiętych smug"))
        capture("atlas-pytanie", fullScreen: true)
        tap("Powiększ ilustrację wzorcową: Cirrus")
        XCTAssertTrue(button("Zmniejsz ilustrację wzorcową: Cirrus").waitForExistence(timeout: 10))
        capture("atlas-wzor", fullScreen: true)
        tap("Zmniejsz ilustrację wzorcową: Cirrus")
        let example = "Pokaż w kadrze: Zagięty koniec"
        XCTAssertFalse(button(example).exists)
        tapAfterShortDrag("Pokaż opis zdjęcia")
        XCTAssertTrue(button(example).waitForExistence(timeout: 10))
        capture("atlas-odpowiedz", fullScreen: true)
        tap(example)
        XCTAssertTrue(button("Wróć do zdjęcia").waitForExistence(timeout: 10))
        capture("atlas-lupa", fullScreen: true)
        tap("Wróć do zdjęcia")
        tap("Kształt na ilustracji")
        XCTAssertTrue(button(hook).waitForExistence(timeout: 10))
        XCTAssertFalse(button("Włącz lupę").exists)
        tap("Zamknij kartę")
        XCTAssertTrue(button("Zamknij kartę").waitForNonExistence(timeout: 5))
        XCTAssertTrue(button("Zbuduj nazwę").exists)
    }

    func test27CompareTheChosenCirrusForm() {
        openAtlasIndex()
        tap("Ci: otwórz Cirrus")
        XCTAssertTrue(button("Punkt 1: Osobne nitki").waitForExistence(timeout: 10))
        tapAfterShortDrag("Porównaj z Cirrus uncinus")
        XCTAssertTrue(button("Tylko prawa").waitForExistence(timeout: 10))
        capture("atlas-porownanie", fullScreen: true)
        tapAfterShortDrag("Zdjęcia")
        let left = button("Powiększ zdjęcie: Cirrus fibratus")
        let right = button("Powiększ zdjęcie: Cirrus uncinus")
        XCTAssertTrue(left.waitForExistence(timeout: 10))
        XCTAssertTrue(right.waitForExistence(timeout: 10))
        XCTAssertTrue(left.frame.midX < right.frame.midX || left.frame.midY < right.frame.minY)
        capture("atlas-dwa-zdjecia", fullScreen: true)
        tapAfterShortDrag("Tylko lewe")
        XCTAssertTrue(button("Pokaż oba zdjęcia").waitForExistence(timeout: 10))
        XCTAssertTrue(visibleText("Odszukaj długie włókna"))
    }

    func test23OneCloudThreeViews() {
        tap("Warstwy")
        XCTAssertTrue(button("Sprawdź miejsce").exists || button("Krok po kroku").exists || button("Powtórz od początku").waitForExistence(timeout: 15))
        if button("Krok po kroku").exists { tap("Krok po kroku") }
        if !button("Sprawdź miejsce").exists || !button("Mapa").exists { tap("Powtórz od początku") }
        XCTAssertTrue(visibleText("Gdzie znika widok?"))
        capture("valley-tarmac", fullScreen: true)
        tap("Mapa")
        tap("Przełęcz, 900 metrów nad poziomem morza")
        XCTAssertTrue(visibleText("W chmurze"))
        capture("valley-top", fullScreen: true)
        tap("Widok")
        tap("Sprawdź miejsce")
        XCTAssertTrue(visibleText("Obserwator jest w chmurze"))
        capture("valley-pass", fullScreen: true)
        tap("Następny krok")
        XCTAssertTrue(visibleText("Okno nad przełęczą"))
        for _ in 0..<19 { tap("Podstawa: zwiększ o 20") }
        tap("Sprawdź odstęp")
        XCTAssertTrue(visibleText("Różnica to 200 m"))
        capture("valley-clearance", fullScreen: true)
        if app.frame.width > 700 {
            rotateTablet(landscape: true)
            XCTAssertTrue(visibleText("Różnica to 200 m"))
            capture("valley-landscape", fullScreen: true)
            rotateTablet(landscape: false)
        }
        app.terminate()
        app.launch()
        waitForBundledUI()
        tap("Warstwy")
        XCTAssertTrue(visibleText("Różnica to 200 m"))
        tap("Następny krok")
        tap("Grań, 2400 metrów nad poziomem morza")
        tap("Sprawdź widok")
        XCTAssertTrue(visibleText("1140 m nad wierzchem tej warstwy"))
        capture("valley-ridge", fullScreen: true)
        tap("Porównaj z fotografiami")
        XCTAssertTrue(visibleText("To dwie fotografie"))
        let photo = app.descendants(matching: .any).matching(NSPredicate(
            format: "(elementType == %d OR elementType == %d) AND label CONTAINS %@",
            XCUIElement.ElementType.button.rawValue, XCUIElement.ElementType.switch.rawValue, "Zdjęcie A"
        )).firstMatch
        capture("valley-stratus", fullScreen: true)
        tapElement(photo, label: "Zdjęcie A")
        tap("Sprawdź zdjęcie")
        XCTAssertTrue(visibleText("Tak, to widok z góry"))
        let link = app.links["Otwórz Stratus w Atlasie"].firstMatch
        tapElement(link, label: "Stratus")
        XCTAssertTrue(visibleText("Stratus nebulosus"))
        capture("valley-atlas", fullScreen: true)
    }

    func test24WindRelativeToRock() {
        tap("Warstwy")
        openWorkshopSheet("Wybierz warstwę. Teraz: Podstawa chmur")
        tap("Gdzie znika odczyt?", contains: true)
        tap("Eksperyment")
        tap("Przełęcz, 900 metrów nad poziomem morza")
        tap("925 hPa")
        tap("Dzień 1")
        XCTAssertTrue(visibleText("Brak odczytu"))
        capture("valley-wind-under", fullScreen: true)
        tap("Dzień 2")
        XCTAssertTrue(visibleText("nad gruntem"))
        capture("valley-wind-over", fullScreen: true)
        openWorkshopSheet("Objaśnienia i źródła")
        XCTAssertTrue(visibleText("Co właściwie wybierasz"))
        capture("valley-wind-info", fullScreen: true)
        tap("Zamknij")
        XCTAssertTrue(button("Zamknij").waitForNonExistence(timeout: 8))
        tap("Sprawdź się")
        XCTAssertTrue(button("Zatwierdź i uzasadnij").waitForExistence(timeout: 15))
        XCTAssertFalse(button("Zatwierdź i uzasadnij").isEnabled)
        capture("valley-decision", fullScreen: true)
    }
    func test32WindyMapFromValley() {
        tap("Warstwy")
        openWorkshopSheet("Wybierz warstwę. Teraz: Podstawa chmur")
        tap("Gdzie znika odczyt?", contains: true)
        tapElement(app.links["Jak czytać Windy"].firstMatch, label: "Jak czytać Windy")
        XCTAssertTrue(visibleText("Czy to wiatr na pasie?"))
        if button("Powtórz").exists { tap("Powtórz") }
        capture("windy-start", fullScreen: true)
        tap("Wiatr wyżej nad lotniskiem")
        tap("Zapisz i sprawdź na mapie")
        tap("850 hPa")
        XCTAssertTrue(visibleText("Co wyjaśnia oba odczyty?"))
        tap("Zmieniliśmy poziom ciśnienia, nie godzinę.")
        tap("Sprawdź odpowiedź")
        XCTAssertTrue(visibleText("Trafny wybór i uzasadnienie"))
        capture("windy-result", fullScreen: true)
        tapElement(app.links["Wróć do Warstw"].firstMatch, label: "Wróć do Warstw")
        let control = app.webViews.firstMatch.descendants(matching: .any)
            .matching(NSPredicate(format: "label == %@", "Wybierz warstwę. Teraz: Wiatr")).firstMatch
        // Both views have the same selector. Wait for the valley link before checking its layer.
        XCTAssertTrue(app.links["Jak czytać Windy"].firstMatch.waitForExistence(timeout: 12), "Powrót do doliny")
        XCTAssertTrue(control.waitForExistence(timeout: 12), "Zachowana warstwa wiatru")
    }
    #endif

    private func verifyNavigationAndDailyReveal(layersLabel: String = "Warstwy") {
        func openReader() {
            tap(layersLabel)
            let reader = app.links["Jak czytać Windy"].firstMatch
            tapElement(reader, label: "Jak czytać Windy")
        }
        tap("Dziś")
        XCTAssertTrue(button(layersLabel).exists)
        XCTAssertFalse(button("Ćwicz rozpoznawanie").exists)
        XCTAssertTrue(visibleText("Jaka to chmura?"))
        tap("Odsłoń odpowiedź")
        XCTAssertTrue(button("Ćwicz rozpoznawanie").exists)
        capture("native-daily-revealed")
        tap("Ukryj odpowiedź")
        XCTAssertFalse(button("Ćwicz rozpoznawanie").exists)
        capture("native-daily-hidden")
        openReader()
        XCTAssertTrue(button("Własna mapa").waitForExistence(timeout: 15))
        XCTAssertTrue(app.links["Wróć do Warstw"].firstMatch.exists)
        openWorkshopSheet("Pozostałe narzędzia")
        for label in ["Balon i klif", "Wiatr z nieba", "METAR / TAF", "Zagrożenia", "Sondaż i Skew-T"] {
            let item = app.links.matching(NSPredicate(format: "label CONTAINS %@", label)).firstMatch
            XCTAssertTrue(item.waitForExistence(timeout: 5), label)
        }
        tap("Zamknij")
        XCTAssertTrue(button("Zamknij").waitForNonExistence(timeout: 8))
        capture("native-layers-tab")
        tap("Rozczytaj depeszę", contains: true)
        XCTAssertTrue(visibleText("Rozczytaj METAR i TAF"))
        XCTAssertTrue(button("Wyjaśnij depeszę").exists)
        openReader()
        tap("Oblicz składowe wiatru", contains: true)
        XCTAssertTrue(visibleText("Sprawdź składowe wiatru"))
        openReader()
        tap("Zrozum warstwy mapy", contains: true)
        XCTAssertTrue(visibleText("Wszystkie liczby są wymyślone do ćwiczenia"))
        openReader()
        tap("Pełne lekcje")
        XCTAssertTrue(app.links.matching(NSPredicate(format: "label CONTAINS %@", "Czytanie atmosfery w pionie"))
            .firstMatch.waitForExistence(timeout: 15))
    }

    func test33SearchAtlasAndNotebook() {
        tap("Dziś")
        tapElement(dialogTrigger("Szukaj w Chmurniku"), label: "Szukaj w Chmurniku")
        let box = app.descendants(matching: .any).matching(NSPredicate(format: "label == %@", "Szukaj w materiałach")).firstMatch
        XCTAssertTrue(box.waitForExistence(timeout: 12))
        box.tap()
        box.typeText("volutus")
        let hit = app.links.matching(NSPredicate(format: "label CONTAINS[c] %@", "volutus")).firstMatch
        XCTAssertTrue(hit.waitForExistence(timeout: 8))
        capture("17-search")
        tapElement(hit, label: "volutus w indeksie")
        XCTAssertTrue(button("Zamknij hasło").waitForExistence(timeout: 12))
        if !button("W notesie").exists { tap("Do notesu") }
        XCTAssertTrue(button("W notesie").waitForExistence(timeout: 6))
        capture("17-volutus")
        tap("Zamknij hasło")
        app.terminate()
        app.launch()
        waitForBundledUI()
        openSection("Notes")
        XCTAssertTrue(app.links.matching(NSPredicate(format: "label CONTAINS[c] %@", "volutus"))
            .firstMatch.waitForExistence(timeout: 12))
        capture("17-notes")
    }

    func test34FirstTripRestoresAtPhoto() {
        // Run on a new trip journal, not a customer's collection.
        tap("Wyprawy")
        let start = app.links["Ruszaj na wyprawę"].firstMatch
        XCTAssertTrue(start.waitForExistence(timeout: 12))
        capture("17-wyprawy")
        tapElement(start, label: "Ruszaj na wyprawę")
        tap("Pokaż ważny szczegół")
        tap("Obejrzyj Cirrostratus")
        tap("Pokaż ważny szczegół")
        tap("Sprawdź na zdjęciu")
        XCTAssertTrue(visibleText("Postaw punkt na zdjęciu"))
        capture("17-kadr")
        app.terminate()
        app.launch()
        waitForBundledUI()
        let resume = app.links.matching(NSPredicate(format: "label CONTAINS[c] %@", "Wznów wyprawę")).firstMatch
        tapElement(resume, label: "Wznów wyprawę na ekranie Dziś")
        XCTAssertTrue(visibleText("Postaw punkt na zdjęciu"))
    }

    func test35ReadMetarAndStartDuty() {
        openSection("Stacja METAR")
        tap("Widzialność: 1500")
        XCTAssertTrue(visibleText("1,5 km"))
        capture("17-depesza")
        tapElement(app.links["Otwórz dyżur"].firstMatch, label: "Dyżur")
        XCTAssertTrue(visibleText("Dyżur na lotnisku"))
    }

    private func englishSearch(_ phrase: String, result: String) {
        tapElement(dialogTrigger("Search Chmurnik"), label: "Search Chmurnik")
        let input = dialogTrigger("Search all materials")
        XCTAssertTrue(input.waitForExistence(timeout: 12))
        input.tap()
        input.typeText(phrase)
        let hit = app.links.matching(NSPredicate(format: "label CONTAINS[c] %@", result)).firstMatch
        XCTAssertTrue(hit.waitForExistence(timeout: 12))
        #if !targetEnvironment(macCatalyst)
        // The narrow outer display can show only the code breakdown above
        // the keyboard. Submit the exact match instead of tapping behind it.
        let keyboard = app.keyboards.firstMatch
        if keyboard.exists && hit.frame.maxY >= keyboard.frame.minY - 40 {
            input.typeText("\n")
            XCTAssertTrue(input.waitForNonExistence(timeout: 12))
            return
        }
        #endif
        tapElement(hit, label: result)
        XCTAssertTrue(input.waitForNonExistence(timeout: 12))
    }

    private func edition(_ language: String, to selection: String) {
        tapElement(dialogTrigger(language), label: language)
        tapElement(dialogTrigger(selection), label: selection)
        XCTAssertTrue(dialogTrigger(selection == "English" ? "Language / Język · English" : "Język / Language · Polski")
            .waitForExistence(timeout: 18))
    }

    func test36BilingualStoreScreens() {
        if dialogTrigger("Język / Language · Polski").exists {
            edition("Język / Language · Polski", to: "English")
        }
        tap("Today")
        XCTAssertTrue(dialogTrigger("Language / Język · English").waitForExistence(timeout: 12))
        capture("18-en-home", fullScreen: true)
        tap("Layers")
        XCTAssertTrue(button("Layers").waitForExistence(timeout: 10))
        capture("18-en-layers", fullScreen: true)
        tap("Field trips")
        let trip = app.links.matching(NSPredicate(format: "label IN %@", ["Start a field trip", "Resume field trip"])).firstMatch
        XCTAssertTrue(trip.waitForExistence(timeout: 12))
        capture("18-en-trips", fullScreen: true)
        tapElement(trip, label: trip.label)
        capture("18-en-field", fullScreen: true)
        tap("Today")
        let more = dialogTrigger("More")
        if more.exists { tapElement(more, label: "More") }
        tap("METAR station")
        capture("18-en-metar", fullScreen: true)
        tap("Today")
        englishSearch("sc cas", result: "Stratocumulus castellanus")
        XCTAssertTrue(visibleText("Stratocumulus castellanus"))
        capture("18-en-sc-cas", fullScreen: true)
        let compare = app.links["Compare with Stratocumulus stratiformis"].firstMatch
        tapElement(compare, label: "Compare with stratiformis")
        XCTAssertTrue(visibleText("Compare species"))
        capture("18-en-comparison", fullScreen: true)
        edition("Language / Język · English", to: "Polski")
        XCTAssertTrue(visibleText("Porównaj gatunki"))
        capture("18-pl-comparison", fullScreen: true)
        app.terminate()
        app.launch()
        waitForBundledUI()
        XCTAssertTrue(dialogTrigger("Język / Language · Polski").waitForExistence(timeout: 12))
        edition("Język / Language · Polski", to: "English")
        XCTAssertTrue(button("Today").waitForExistence(timeout: 12))
    }

    func test37BilingualStoreWeather() {
        if dialogTrigger("Język / Language · Polski").exists {
            edition("Język / Language · Polski", to: "English")
        }
        tap("Today")
        englishSearch("radar", result: "Tracking radar echoes")
        XCTAssertTrue(visibleText("Tracking radar echoes"))
        capture("18-en-radar", fullScreen: true)
        edition("Language / Język · English", to: "Polski")
        XCTAssertTrue(visibleText("Ruch echa radarowego"))
        capture("18-pl-radar", fullScreen: true)
        edition("Język / Language · Polski", to: "English")
        tap("Today")
        englishSearch("gust", result: "Gusts on the water")
        XCTAssertTrue(visibleText("Gusts on the water"))
        capture("18-en-sail", fullScreen: true)
    }

    func test07IsolatedMacPhotoAndPersistence() throws {
        #if targetEnvironment(macCatalyst)
        let environment = ProcessInfo.processInfo.environment
        guard environment["CHMURNIK_QA_APP_ID"] == "cloud.chmurnik.qa.v4.development",
              let photo = environment["CHMURNIK_QA_PHOTO"] else {
            throw XCTSkip("Run only through the isolated macOS QA test plan")
        }
        defer { app.terminate() }
        XCTAssertTrue(visibleText("Poznaj chmury nad sobą"))
        capture("mac-qa-home")
        tap("Wybierz zdjęcie nieba")
        let picker = app.sheets["open-panel"]
        XCTAssertTrue(picker.waitForExistence(timeout: 15), app.debugDescription)
        app.typeKey("g", modifierFlags: [.command, .shift])
        let pathField = app.textFields["PathTextField"]
        XCTAssertTrue(pathField.waitForExistence(timeout: 15), app.debugDescription)
        pathField.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).click()
        pathField.typeKey("a", modifierFlags: [.command])
        pathField.typeText(photo)
        XCTAssertEqual(XCTWaiter.wait(for: [XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "value == %@", photo), object: pathField
        )], timeout: 15), .completed, "The full fixture path must arrive before confirming Go To")
        app.typeKey(.return, modifierFlags: [])
        XCTAssertEqual(XCTWaiter.wait(for: [XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "exists == false"), object: pathField
        )], timeout: 15), .completed, "Go To must close before opening the selected file")
        // Go To can highlight the file while the Open button remains disabled.
        let selectedFile = app.textFields.matching(NSPredicate(
            format: "value == %@", URL(fileURLWithPath: photo).lastPathComponent
        )).firstMatch
        XCTAssertTrue(selectedFile.waitForExistence(timeout: 15), app.debugDescription)
        selectedFile.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).doubleClick()
        XCTAssertEqual(XCTWaiter.wait(for: [XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "exists == false"), object: picker
        )], timeout: 30), .completed, "The native picker must finish before waiting for cloud proposals")
        let proposal = button("Zaznacz proponowany fragment 1")
        XCTAssertTrue(proposal.waitForExistence(timeout: 90), app.debugDescription)
        capture("mac-qa-proposals")
        tap("Zaznacz proponowany fragment 1")
        tap("Bliżej")
        let grip = button("Przesuń ramkę: przeciągnij lub użyj strzałek")
        let corner = app.sliders["Zmień rozmiar ramki: przeciągnij róg lub użyj strzałek"]
        tapElement(corner, label: "Focus crop corner")
        let before = grip.frame.width
        app.typeKey(.rightArrow, modifierFlags: [])
        let larger = XCTNSPredicateExpectation(predicate: NSPredicate { _, _ in grip.frame.width > before + 1 }, object: nil)
        XCTAssertEqual(XCTWaiter.wait(for: [larger], timeout: 5), .completed)
        tap("Sprawdź zaznaczony fragment")
        XCTAssertTrue(button("Szczegóły analizy i jej ograniczenia").waitForExistence(timeout: 90), app.debugDescription)
        tap("Szczegóły analizy i jej ograniczenia")
        XCTAssertTrue(visibleText("3.0-ensemble-selected-region-experimental"))
        tap("Szczegóły analizy i jej ograniczenia")
        capture("mac-qa-result")
        tap("Zapisz w Moim niebie")
        XCTAssertTrue(visibleText("Twoje rozpoznanie i notatki"))
        let note = app.textViews["Notatka"].firstMatch
        XCTAssertTrue(note.waitForExistence(timeout: 15), app.debugDescription)
        let originalNote = try XCTUnwrap(note.value as? String)
        XCTAssertTrue(originalNote.contains("Zachowano całe zdjęcie."))
        let marker = "QA persistence \(UUID().uuidString)"
        tapElement(note, label: "Notatka")
        note.typeKey(.downArrow, modifierFlags: [.command])
        app.typeText("\n" + marker)
        let expectedNote = originalNote + "\n" + marker
        XCTAssertEqual(XCTWaiter.wait(for: [XCTNSPredicateExpectation(
            predicate: NSPredicate(format: "value == %@", expectedNote), object: note
        )], timeout: 10), .completed, app.debugDescription)
        tap("Zapisz zmiany")
        XCTAssertTrue(visibleText("Zmiany zapisane. Oryginalny wynik modelu pozostał bez zmian."))
        app.terminate()
        app.launch()
        tap("Moje niebo")
        let observation = app.buttons.matching(NSPredicate(format: "label CONTAINS %@", "Obserwacja bez rozpoznania")).firstMatch
        XCTAssertTrue(observation.waitForExistence(timeout: 15), app.debugDescription)
        tap("Obserwacja bez rozpoznania", contains: true)
        XCTAssertTrue(note.waitForExistence(timeout: 15), app.debugDescription)
        XCTAssertEqual(note.value as? String, expectedNote, "The newly saved observation must survive relaunch")
        XCTAssertTrue(app.images.matching(NSPredicate(format: "label BEGINSWITH %@", "Własne zdjęcie nieba,")).firstMatch.waitForExistence(timeout: 15))
        tap("Szczegóły zapisanego wyniku")
        XCTAssertTrue(visibleText("3.0-ensemble-selected-region-experimental"))
        capture("mac-qa-restored-observation")
        #else
        throw XCTSkip("Isolated Mac test only")
        #endif
    }
}
